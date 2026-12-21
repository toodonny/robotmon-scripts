$ErrorActionPreference = "Stop"

$adb = Get-Process -Name "adb" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty Path
if (-not $adb) {
    $adb = "C:\LDPlayer\LDPlayer14\adb.exe"
}
Write-Host "ADB: $adb"

& $adb forward tcp:9222 localabstract:chrome_devtools_remote | Out-Null

$targets = Invoke-RestMethod -Uri "http://127.0.0"
$target = $targets | Where-Object {
    $_.type -eq "page" -and ($_.url -match "asgard100\.com|tw212-world-phone\.html")
} | Select-Object -First 1

if (-not $target) {
    $target = $targets | Where-Object { $_.type -eq "page" -and $_.webSocketDebuggerUrl } | Select-Object -First 1
}
if (-not $target) {
    throw "No debuggable Chrome page found."
}
Write-Host "Target: $($target.url)"

$jsPath = Join-Path $PSScriptRoot "presence_v4.js"
$jsCode = [System.IO.File]::ReadAllText($jsPath, [System.Text.Encoding]::UTF8)

$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ct = [System.Threading.CancellationToken]::None
$ws.ConnectAsync([Uri]$target.webSocketDebuggerUrl, $ct).Wait()

function Send-Cdp($id, $method, $params) {
    $payload = @{ id = $id; method = $method; params = $params } | ConvertTo-Json -Depth 10 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
    $seg = New-Object System.ArraySegment[byte]($bytes, 0, $bytes.Length)
    $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait()
}

function Recv-Cdp() {
    $ms = New-Object System.IO.MemoryStream
    $buf = New-Object byte[] 65536
    do {
        $seg = New-Object System.ArraySegment[byte]($buf, 0, $buf.Length)
        $res = $ws.ReceiveAsync($seg, $ct).Result
        if ($res.MessageType -eq [System.Net.WebSockets.WebSocketMessageType]::Close) {
            return $null
        }
        $ms.Write($buf, 0, $res.Count)
    } while (-not $res.EndOfMessage)
    $text = [System.Text.Encoding]::UTF8.GetString($ms.ToArray())
    return ($text | ConvertFrom-Json)
}

Send-Cdp 1 "Runtime.enable" @{}

$ctxId = $null
$deadline = (Get-Date).AddSeconds(5)
while ((Get-Date) -lt $deadline -and -not $ctxId) {
    $msg = Recv-Cdp
    if (-not $msg) { break }
    if ($msg.method -eq "Runtime.executionContextCreated") {
        $ctx = $msg.params.context
        $origin = [string]$ctx.origin
        $name = [string]$ctx.name
        if ($origin -match "45\.76\.110\.96" -or $name -match "tw212-world-phone") {
            $ctxId = $ctx.id
        }
    }
}

if (-not $ctxId) {
    $ws.Dispose()
    throw "tw212-world-phone execution context not found."
}
Write-Host "Context ID: $ctxId"

Send-Cdp 2 "Runtime.evaluate" @{
    expression    = $jsCode
    contextId     = $ctxId
    returnByValue = $true
}

while ($true) {
    $msg = Recv-Cdp
    if (-not $msg) { break }
    if ($msg.id -eq 2) {
        Write-Host ("Result: " + ($msg.result.result.value | ConvertTo-Json -Compress))
        break
    }
}

$ws.Dispose()
