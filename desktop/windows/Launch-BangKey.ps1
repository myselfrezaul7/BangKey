param([switch]$GlobalVoice)

$ErrorActionPreference = 'Stop'
$installRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$baseUrl = 'http://127.0.0.1:3000'
$url = "$baseUrl/"
$healthUrl = "$baseUrl/api/health"
if ($GlobalVoice) { $url = "$baseUrl/?bangkeyGlobalVoice=1" }
$serverPath = Join-Path $installRoot 'dist\server.cjs'
$logDirectory = Join-Path $installRoot 'logs'
$stdoutLogPath = Join-Path $logDirectory 'server.stdout.log'
$stderrLogPath = Join-Path $logDirectory 'server.stderr.log'

function Test-BangKeyServer {
  try {
    $health = Invoke-RestMethod -Uri $healthUrl -TimeoutSec 1
    return $health.app -eq 'BangKey' -and $health.status -eq 'ok'
  } catch {
    return $false
  }
}

function Show-BangKeyError([string]$message) {
  Add-Type -AssemblyName System.Windows.Forms
  [System.Windows.Forms.MessageBox]::Show(
    $message,
    'Bangla Keyboard for Windows',
    [System.Windows.Forms.MessageBoxButtons]::OK,
    [System.Windows.Forms.MessageBoxIcon]::Error
  ) | Out-Null
}

if (-not (Test-Path -LiteralPath $serverPath)) {
  Show-BangKeyError 'BangKey could not find its local app files. Run Install-BangKey.ps1 -Install from your BangKey checkout to repair it.'
  exit 1
}

if (-not (Test-BangKeyServer)) {
  $node = Get-Command node.exe -ErrorAction SilentlyContinue
  if (-not $node) {
    Show-BangKeyError 'Node.js is required to start BangKey. Install the current Node.js LTS release, then run Install-BangKey.ps1 -Install again.'
    exit 1
  }

  New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
  $env:NODE_ENV = 'production'
  $env:PORT = '3000'
  Start-Process -FilePath $node.Source `
    -ArgumentList @('"' + $serverPath + '"') `
    -WorkingDirectory $installRoot `
    -WindowStyle Hidden `
    -RedirectStandardOutput $stdoutLogPath `
    -RedirectStandardError $stderrLogPath | Out-Null

  $ready = $false
  for ($attempt = 0; $attempt -lt 40; $attempt++) {
    Start-Sleep -Milliseconds 250
    if (Test-BangKeyServer) {
      $ready = $true
      break
    }
  }

  if (-not $ready) {
    Show-BangKeyError "BangKey could not start its local server on port 3000. Check that the port is free, then try again.`n`nLogs: $stdoutLogPath`n$stderrLogPath"
    exit 1
  }
}

$chromePath = @(
  (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
  (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
  (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe')
) | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1

if ($chromePath) {
  Start-Process -FilePath $chromePath -ArgumentList @('--app=' + $url)
} else {
  Start-Process $url
}
