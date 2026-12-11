
# 直接開啟「取得新的廣告 ID」頁面
$adb = (Get-Process adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path
if (-not $adb) { $adb = "adb" }

& $adb -s emulator-5554 shell "su -c 'am start -n com.google.android.gms/.adsidentity.settings.AdsIdentitySettingsActivity'"

# =========「取得新的廣告 ID」 方法 1：透過 Root 直接刪除廣告 ID 設定檔並重啟 GMS
$adb = (Get-Process adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path
if (-not $adb) { $adb = "adb" }

# 1. 刪除儲存廣告 ID 的系統設定檔
& $adb -s emulator-5554 shell "su -c 'rm -f /data/data/com.google.android.gms/shared_prefs/adid_settings.xml'"

# 2. 強制停止 GMS 讓它重新載入並生成新的廣告 ID
& $adb -s emulator-5554 shell am force-stop com.google.android.gms

Write-Host "Ad ID reset complete!" -ForegroundColor Green


# ========= 「刪除廣告 ID」的選項 方法 1：背景直接寫入設定檔（完全免開畫面、100% 精準）
$adb = (Get-Process adb -ErrorAction SilentlyContinue | Select-Object -First 1).Path
if (-not $adb) { $adb = "adb" }

# 1. 寫入停用/刪除廣告 ID 設定（將 enable_limit_ad_tracking 設為 true）
$xmlContent = '<?xml version="1.0" encoding="utf-8" standalone="yes" ?><map><boolean name="enable_limit_ad_tracking" value="true" /></map>'
& $adb -s emulator-5554 shell "su -c 'mkdir -p /data/data/com.google.android.gms/shared_prefs && echo '\''$xmlContent'\'' > /data/data/com.google.android.gms/shared_prefs/adid_settings.xml && chmod 660 /data/data/com.google.android.gms/shared_prefs/adid_settings.xml'"

# 2. 重啟 GMS 讓設定立即生效
& $adb -s emulator-5554 shell am force-stop com.google.android.gms

Write-Host "Ad ID deleted (set to 0000...)!" -ForegroundColor Green