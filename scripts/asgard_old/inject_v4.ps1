$ErrorActionPreference = "Stop"

$adb = Get-Process -Name "adb" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Path
if (-not $adb) {
    $adb = "C:\LDPlayer\LDPlayer14\adb.exe"
}
Write-Host "ADB: $adb"

$port = 9222
& $adb forward ("tcp:" + $port) localabstract:chrome_devtools_remote | Out-Null

$hostIp = (@(127, 0, 0, 1) -join ".")
$jsonUri = "http://" + $hostIp + ":" + $port + "/json"
$targets = Invoke-RestMethod -Uri $jsonUri

$target = $targets | Where-Object {
    $_.type -eq "page" -and ($_.url -match "asgard100\.com|tw212-world-phone")
} | Select-Object -First 1

if (-not $target) {
    $target = $targets | Where-Object { $_.type -eq "page" -and $_.webSocketDebuggerUrl } | Select-Object -First 1
}
if (-not $target) {
    throw "No debuggable Chrome page found."
}
Write-Host "Target: [$($target.type)] $($target.url)"

$jsPath = Join-Path $PSScriptRoot "presence_v4.js"
$jsCode = [System.IO.File]::ReadAllText($jsPath, [System.Text.Encoding]::UTF8)

$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ct = [System.Threading.CancellationToken]::None
$ws.ConnectAsync([Uri]$target.webSocketDebuggerUrl, $ct).Wait()

$script:recvBuf = New-Object byte[] 65536
$script:recvMs = New-Object System.IO.MemoryStream
$script:recvTask = $null

function Send-Cdp($id, $method, $params, $sessionId = $null) {
    $obj = @{ id = $id; method = $method; params = $params }
    if ($sessionId) {
        $obj.sessionId = $sessionId
    }
    $payload = $obj | ConvertTo-Json -Depth 10 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
    $seg = New-Object System.ArraySegment[byte]($bytes, 0, $bytes.Length)
    $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait()
}

function Recv-CdpTimeout($timeoutMs) {
    $deadline = (Get-Date).AddMilliseconds($timeoutMs)
    while ($true) {
        if (-not $script:recvTask) {
            $seg = New-Object System.ArraySegment[byte]($script:recvBuf, 0, $script:recvBuf.Length)
            $script:recvTask = $ws.ReceiveAsync($seg, $ct)
        }

        $remainMs = [int][Math]::Max(1, ($deadline - (Get-Date)).TotalMilliseconds)
        if (-not $script:recvTask.Wait($remainMs)) {
            return $null
        }

        $res = $script:recvTask.Result
        $script:recvTask = $null

        if ($res.MessageType -eq [System.Net.WebSockets.WebSocketMessageType]::Close) {
            return $null
        }

        $script:recvMs.Write($script:recvBuf, 0, $res.Count)
        if ($res.EndOfMessage) {
            $text = [System.Text.Encoding]::UTF8.GetString($script:recvMs.ToArray())
            $script:recvMs.SetLength(0)
            if (-not $text) {
                return $null
            }
            return ($text | ConvertFrom-Json)
        }
    }
}

function Print-FrameTree($node, $depth = 0) {
    if (-not $node -or -not $node.frame) { return }
    $indent = "  " * $depth
    Write-Host ("${indent}FRAME id=$($node.frame.id) url=$($node.frame.url) securityOrigin=$($node.frame.securityOrigin)")
    if ($node.childFrames) {
        foreach ($child in $node.childFrames) {
            Print-FrameTree $child ($depth + 1)
        }
    }
}

try {
    Send-Cdp 1 "Page.enable" @{}
    Send-Cdp 2 "Page.getFrameTree" @{}
    Send-Cdp 3 "Target.setAutoAttach" @{
        autoAttach             = $true
        waitForDebuggerOnStart = $false
        flatten                = $true
    }

    $matchedSession = $null
    $fallbackIframeSession = $null
    $deadline = (Get-Date).AddSeconds(5)

    while ((Get-Date) -lt $deadline -and -not $matchedSession) {
        $msg = Recv-CdpTimeout 500
        if (-not $msg) { continue }

        if ($null -ne $msg.id -and $msg.id -ne 5) {
            Write-Host ("ANY-ID: " + ($msg | ConvertTo-Json -Depth 6 -Compress))
        }

        if ($msg.id -eq 2 -and $msg.result.frameTree) {
            Print-FrameTree $msg.result.frameTree
        }

        if ($msg.method -eq "Target.attachedToTarget") {
            $info = $msg.params.targetInfo
            $sid = [string]$msg.params.sessionId
            Write-Host "ATTACHED session=$sid type=$($info.type) url=$($info.url)"
            if ($info.url -match "45\.76\.110\.96|tw212-world-phone") {
                $matchedSession = $sid
            } elseif ($info.type -eq "iframe" -and -not $fallbackIframeSession) {
                $fallbackIframeSession = $sid
            }
        }
    }

    $useSession = $matchedSession
    if (-not $useSession) {
        $useSession = $fallbackIframeSession
    }
    if (-not $useSession) {
        throw "No matching child target session found. Check FRAME and ATTACHED output above."
    }
    Write-Host "Using Session: $useSession"

    Send-Cdp 10 "Runtime.enable" @{} $useSession
    $candidateCtxIds = @()
    $ctxDeadline = (Get-Date).AddSeconds(3)
    while ((Get-Date) -lt $ctxDeadline) {
        $msg = Recv-CdpTimeout 300
        if (-not $msg) { continue }
        if ($msg.sessionId -eq $useSession -and $msg.method -eq "Runtime.executionContextCreated") {
            $ctx = $msg.params.context
            Write-Host "SESSION CTX id=$($ctx.id) origin=$($ctx.origin) frameId=$($ctx.auxData.frameId) isDefault=$($ctx.auxData.isDefault)"
            if ($ctx.auxData -and $ctx.auxData.isDefault -and $ctx.origin -match "45\.76\.110\.96") {
                $candidateCtxIds += [int]$ctx.id
            }
        }
    }

    $ctxId = $null
    $probeReqId = 50
    foreach ($cid in $candidateCtxIds) {
        $probeReqId++
        Send-Cdp $probeReqId "Runtime.evaluate" @{
            expression    = "location.href"
            contextId     = $cid
            returnByValue = $true
        } $useSession

        $pDeadline = (Get-Date).AddSeconds(2)
        while ((Get-Date) -lt $pDeadline) {
            $pMsg = Recv-CdpTimeout 300
            if (-not $pMsg) { continue }
            if ($pMsg.id -eq $probeReqId) {
                $href = [string]$pMsg.result.result.value
                Write-Host "CHECK CTX id=$cid href=$href"
                if ($href -match "tw212-world-phone") {
                    $ctxId = $cid
                }
                break
            }
        }
        if ($ctxId) { break }
    }
    if (-not $ctxId) {
        throw "Could not find executionContext with tw212-world-phone URL."
    }
    Write-Host "Selected Outer Context ID: $ctxId"


    $evalParams = @{
        expression    = $jsCode
        returnByValue = $true
    }
    
    if ($ctxId) {
        $evalParams.contextId = $ctxId
        Write-Host "Context ID: $ctxId"
    }

    function Format-CdpArgs($cdpArgs) {
        if (-not $cdpArgs) { return "" }
        $parts = foreach ($arg in $cdpArgs) {
            if ($null -ne $arg.value) {
                if ($arg.value -is [string]) {
                    $arg.value
                } else {
                    $arg.value | ConvertTo-Json -Depth 5 -Compress
                }
            } elseif ($arg.preview -and $arg.preview.properties) {
                $props = foreach ($p in $arg.preview.properties) {
                    "$($p.name)=$($p.value)"
                }
                "{" + ($props -join ", ") + "}"
            } elseif ($arg.description) {
                [string]$arg.description
            } else {
                [string]$arg.type
            }
        }
        return ($parts -join " ")
    }

    Send-Cdp 5 "Runtime.evaluate" $evalParams $useSession

    Send-Cdp 99 "Runtime.evaluate" @{
        expression    = "JSON.stringify({ href: location.href, hasPanel: !!document.getElementById('presenceCheck1103'), hasHandler: !!window._presenceEventHandler, logs: (window._captchaLogs || []).length })"
        returnByValue = $true
    } $useSession

    Write-Host "Listening console output (Ctrl+C to stop)..."
    while ($ws.State -eq [System.Net.WebSockets.WebSocketState]::Open) {
        $msg = Recv-CdpTimeout 500
        if (-not $msg) { continue }

        if ($msg.id -eq 5) {

            if ($msg.result.exceptionDetails) {
                Write-Host ("Exception: " + ($msg.result.exceptionDetails | ConvertTo-Json -Depth 5 -Compress))
            } else {
                Write-Host ("Result: " + ($msg.result.result.value | ConvertTo-Json -Depth 5 -Compress))
            }
            continue
        }

        if ($msg.id -eq 99) {
            Write-Host ("ProbeRaw: " + ($msg | ConvertTo-Json -Depth 6 -Compress))
            continue
        }


        if ($msg.sessionId -ne $useSession) { continue }

        if ($msg.method -eq "Runtime.consoleAPICalled") {
            $ts = Get-Date -Format "HH:mm:ss.fff"
            $level = ([string]$msg.params.type).ToUpper()
            $text = Format-CdpArgs $msg.params.args
            Write-Host "[$ts] [$level] $text"
        } elseif ($msg.method -eq "Runtime.exceptionThrown") {
            $ts = Get-Date -Format "HH:mm:ss.fff"
            $detail = $msg.params.exceptionDetails
            $errText = if ($detail.exception -and $detail.exception.description) {
                [string]$detail.exception.description
            } else {
                [string]$detail.text
            }
            Write-Host "[$ts] [EXCEPTION] $errText"
        }
    }

} finally {
    $ws.Dispose()
}
