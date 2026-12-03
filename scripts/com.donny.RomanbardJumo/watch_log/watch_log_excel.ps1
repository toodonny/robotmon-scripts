[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

# 1. 自動抓取模擬器背景執行中的 adb.exe
$adb = (Get-Process adb, nox_adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path
if (-not $adb -or -not (Test-Path $adb)) {
    $candidatePaths = @(
        (Join-Path $PSScriptRoot "bin\adb.exe"),
        "E:\github\robotmon-scripts\scripts\com.donny.RomanbardJumo\bin\adb.exe",
        "C:\VS_CODE\robotmon\robotmon-scripts\scripts\com.donny.RomanbardJumo\bin\adb.exe"
    )
    $adb = $candidatePaths | Where-Object { Test-Path $_ } | Select-Object -First 1
}

if (-not $adb) {
    Write-Host "Error: adb.exe not found!" -ForegroundColor Red
    exit
}

# 2. 啟動 Excel 並建立新活頁簿（設為可見視窗）
Write-Host "正在啟動 Excel 即時監控視窗..." -ForegroundColor Cyan
$excel = New-Object -ComObject Excel.Application
$excel.Visible = $true
$workbook = $excel.Workbooks.Add()
$sheet = $workbook.Worksheets.Item(1)
$sheet.Name = "Robotmon_Log"

# 設定第一列標題與欄寬
$sheet.Cells.Item(1, 1) = "時間"
$sheet.Cells.Item(1, 2) = "訊息內容"
$sheet.Rows.Item(1).Font.Bold = $true
$sheet.Columns.Item(1).ColumnWidth = 16
$sheet.Columns.Item(2).ColumnWidth = 85

# 凍結第一列標題，並開啟自動篩選漏斗
$excel.ActiveWindow.SplitRow = 1
$excel.ActiveWindow.FreezePanes = $true
$sheet.Range("A1:B1").AutoFilter() | Out-Null

$row = 2
$device = "emulator-5554"
& $adb disconnect 127.0.0.1:5555 2>$null | Out-Null
& $adb -s $device logcat -c

Write-Host "已連接 Excel！Log 正在即時逐列寫入中（按 Ctrl+C 停止）..." -ForegroundColor Green

& $adb -s $device logcat -v time -s GoLog:I | ForEach-Object {
    if ($_ -match "^\d{2}-\d{2}\s+(\d{2}:\d{2}:\d{2}\.\d{3})\s+I/GoLog\s*\(\s*\d+\):\s*(.*)$") {
        $time = $matches.Item(1)
        $msg  = $matches.Item(2)
        
        if ($msg -notmatch "^(init device: set PATH|Set CPU Number|timeout)") {
            # 黑色視窗同步顯示
            Write-Host "[$time] $msg" -ForegroundColor Gray
            
            # 即時寫入 Excel 儲存格（用 try 包覆避免你剛好在點選儲存格編輯時發生 COM 衝突）
            try {
                $sheet.Cells.Item($row, 1) = $time
                $sheet.Cells.Item($row, 2) = $msg
                
                # 若命中重要關鍵字（如重生升級、精準成功），自動將該列文字標成綠色加粗
                if ($msg -match "執行重生升級|精準成功|獲得|獎勵") {
                    $sheet.Rows.Item($row).Font.Color = 0x008000
                    $sheet.Rows.Item($row).Font.Bold = $true
                }
                
                $row++
            } catch {
                # 若你當下正在用滑鼠雙擊儲存格打字，Excel 會暫時鎖定 COM 寫入，略過避免中斷
            }
        }
    }
}
