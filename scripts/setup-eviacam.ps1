<#
.SYNOPSIS
  One-time setup so PainBridge can start Eviacam (Enable Viacam) by itself.

.DESCRIPTION
  Registers an `eviacam://` link type for the CURRENT Windows user (no admin needed).
  When PainBridge loads, it opens `eviacam://start`, and Windows runs a small launcher that starts
  eviacam.exe only if it is not already running.
  First time only: Chrome/Edge asks "Open Enable Viacam Launcher?". Tick "Always allow".

  eviacam.exe requires administrator rights, so Windows shows a UAC "Yes/No" prompt when it starts.
  Optional -NoUacPrompt (ADMIN PowerShell, once) creates a scheduled task "PainBridgeEviacam" that is
  allowed to run Eviacam elevated, so it starts with NO prompt (used by the page link and `npm run dev`).

  Optional -AutoLaunchPolicy (ADMIN PowerShell) sets the Chrome/Edge policy "AutoLaunchProtocolsFromOrigins",
  so the browser's first-time prompt is skipped for the given origins.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\setup-eviacam.ps1
  powershell -ExecutionPolicy Bypass -File scripts\setup-eviacam.ps1 -NoUacPrompt          (admin)
  powershell -ExecutionPolicy Bypass -File scripts\setup-eviacam.ps1 -AutoLaunchPolicy -Origins "http://localhost:5173","https://your-site"   (admin)
  powershell -ExecutionPolicy Bypass -File scripts\setup-eviacam.ps1 -Uninstall
#>
param(
  [string]$EviacamPath = "",
  [switch]$NoUacPrompt,
  [switch]$AutoLaunchPolicy,
  [string[]]$Origins = @("http://localhost:5173", "http://localhost:4173"),
  [switch]$Uninstall
)

$ErrorActionPreference = "Stop"
$Protocol = "eviacam"
$ClassKey = "HKCU:\Software\Classes\$Protocol"
$LauncherDir = Join-Path $env:LOCALAPPDATA "PainBridge"
$Launcher = Join-Path $LauncherDir "launch-eviacam.vbs"
$TaskName = "PainBridgeEviacam"

function Test-Admin {
  ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator)
}

if ($Uninstall) {
  if (Test-Path $ClassKey) { Remove-Item $ClassKey -Recurse -Force }
  if (Test-Path $Launcher) { Remove-Item $Launcher -Force }
  if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) {
    try { Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false }
    catch { Write-Host "Run as Administrator to remove the scheduled task." -ForegroundColor Yellow }
  }
  Write-Host "Removed the eviacam:// link, launcher and task." -ForegroundColor Green
  exit 0
}

# 1. Find eviacam.exe
if (-not $EviacamPath) {
  $candidates = @(
    "${env:ProgramFiles(x86)}\Enable Viacam\bin\eviacam.exe",
    "$env:ProgramFiles\Enable Viacam\bin\eviacam.exe"
  )
  $EviacamPath = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $EviacamPath -or -not (Test-Path $EviacamPath)) {
  Write-Host "eviacam.exe not found. Install Enable Viacam (https://eviacam.crea-si.com) or pass -EviacamPath." -ForegroundColor Red
  exit 1
}
$EviacamDir = Split-Path $EviacamPath -Parent
Write-Host "Found Eviacam: $EviacamPath"

# 2. Launcher: start Eviacam only if it isn't running. Uses the elevated task if present (no prompt),
#    otherwise asks Windows to elevate (UAC prompt).
New-Item -ItemType Directory -Force -Path $LauncherDir | Out-Null
$vbs = @"
' PainBridge -> Enable Viacam launcher (created by scripts/setup-eviacam.ps1)
Set wmi = GetObject("winmgmts:\\.\root\cimv2")
Set procs = wmi.ExecQuery("SELECT * FROM Win32_Process WHERE Name = 'eviacam.exe'")
If procs.Count = 0 Then
  Set sh = CreateObject("WScript.Shell")
  rc = sh.Run("schtasks /Run /TN $TaskName", 0, True)
  If rc <> 0 Then
    Set app = CreateObject("Shell.Application")
    app.ShellExecute "$EviacamPath", "", "$EviacamDir", "runas", 1
  End If
End If
"@
Set-Content -Path $Launcher -Value $vbs -Encoding ASCII

# 3. Register eviacam:// for this user
New-Item -Path "$ClassKey\shell\open\command" -Force | Out-Null
New-Item -Path "$ClassKey\DefaultIcon" -Force | Out-Null
Set-Item -Path $ClassKey -Value "URL:Enable Viacam Launcher"
New-ItemProperty -Path $ClassKey -Name "URL Protocol" -Value "" -PropertyType String -Force | Out-Null
Set-Item -Path "$ClassKey\DefaultIcon" -Value "`"$EviacamPath`",0"
Set-Item -Path "$ClassKey\shell\open\command" -Value "wscript.exe `"$Launcher`" `"%1`""
Write-Host "Registered eviacam:// for user $env:USERNAME" -ForegroundColor Green

# 4. Optional: elevated scheduled task -> no UAC prompt
if ($NoUacPrompt) {
  if (-not (Test-Admin)) {
    Write-Host "-NoUacPrompt needs an Administrator PowerShell. Skipped." -ForegroundColor Yellow
  } else {
    $action = New-ScheduledTaskAction -Execute $EviacamPath -WorkingDirectory $EviacamDir
    $principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Highest
    $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit 0
    Register-ScheduledTask -TaskName $TaskName -Action $action -Principal $principal -Settings $settings -Force | Out-Null
    Write-Host "Created scheduled task '$TaskName': Eviacam now starts without the UAC prompt." -ForegroundColor Green
  }
}

# 5. Optional: skip the browser's first-time prompt
if ($AutoLaunchPolicy) {
  if (-not (Test-Admin)) {
    Write-Host "-AutoLaunchPolicy needs an Administrator PowerShell. Skipped." -ForegroundColor Yellow
  } else {
    $value = ConvertTo-Json -Compress @(@{ protocol = $Protocol; allowed_origins = $Origins })
    foreach ($browser in @("Google\Chrome", "Microsoft\Edge")) {
      $key = "HKLM:\SOFTWARE\Policies\$browser"
      New-Item -Path $key -Force | Out-Null
      New-ItemProperty -Path $key -Name "AutoLaunchProtocolsFromOrigins" -Value $value -PropertyType String -Force | Out-Null
    }
    Write-Host "Browser policy set for: $($Origins -join ', '). Restart the browser." -ForegroundColor Green
  }
}

Write-Host ""
Write-Host "Done. Open PainBridge (or run npm run dev): Eviacam will start automatically."
