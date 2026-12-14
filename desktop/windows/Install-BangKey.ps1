[CmdletBinding()]
param(
  [switch]$Install,
  [switch]$Uninstall,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

if ($Install -and $Uninstall) {
  throw 'Choose either -Install or -Uninstall, not both.'
}
if (-not $Install -and -not $Uninstall) {
  $Install = $true
}

$installRoot = Join-Path $env:LOCALAPPDATA 'BangKey'
$markerPath = Join-Path $installRoot '.bangkey-install.json'
$filesManifestPath = Join-Path $installRoot '.bangkey-owned-files.json'
$shortcutsManifestPath = Join-Path $installRoot '.bangkey-owned-shortcuts.json'
$startupDirectory = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Startup'
$programsDirectory = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'
$desktopDirectory = [Environment]::GetFolderPath('Desktop')
$shortcutName = 'Bangla Keyboard for Windows.lnk'

function Get-AhkV2Path {
  $candidates = @(
    (Join-Path $env:LOCALAPPDATA 'Programs\AutoHotkey\v2\AutoHotkey64.exe'),
    (Join-Path $env:ProgramFiles 'AutoHotkey\v2\AutoHotkey64.exe'),
    (Join-Path ${env:ProgramFiles(x86)} 'AutoHotkey\v2\AutoHotkey64.exe')
  )
  $command = Get-Command AutoHotkey64.exe -ErrorAction SilentlyContinue
  if ($command) { $candidates += $command.Source }
  foreach ($candidate in $candidates) {
    if ($candidate -and (Test-Path -LiteralPath $candidate -PathType Leaf)) {
      return (Resolve-Path -LiteralPath $candidate).Path
    }
  }
  return $null
}

function Get-ShortcutObject([string]$path) {
  $shell = New-Object -ComObject WScript.Shell
  return $shell.CreateShortcut($path)
}

function Set-Shortcut([string]$path, [string]$target, [string]$arguments, [string]$workingDirectory) {
  $parent = Split-Path -Parent $path
  New-Item -ItemType Directory -Path $parent -Force | Out-Null
  $shortcut = Get-ShortcutObject $path
  $shortcut.TargetPath = $target
  $shortcut.Arguments = $arguments
  $shortcut.WorkingDirectory = $workingDirectory
  $shortcut.Description = 'BangKey local Bengali keyboard'
  $shortcut.Save()
}

function Test-ShortcutOwnedByBangKey([string]$path, [string]$launchVbs, [string]$companionPath, [string]$ahkPath) {
  if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { return $false }
  $shortcut = Get-ShortcutObject $path
  $arguments = $shortcut.Arguments
  $target = $shortcut.TargetPath
  if ($arguments -and $arguments.Contains($launchVbs)) { return $true }
  if ($target -and $ahkPath -and $target.Equals($ahkPath, [StringComparison]::OrdinalIgnoreCase) -and $arguments -and $arguments.Contains($companionPath)) { return $true }
  return $false
}

function Remove-OwnedShortcuts([string]$launchVbs, [string]$companionPath, [string]$ahkPath) {
  if (-not (Test-Path -LiteralPath $shortcutsManifestPath)) { return }
  $records = @(Get-Content -LiteralPath $shortcutsManifestPath -Raw | ConvertFrom-Json)
  foreach ($record in $records) {
    $path = [string]$record.path
    if (-not $path) { continue }
    $fullPath = [IO.Path]::GetFullPath($path)
    $safeParents = @(
      [IO.Path]::GetFullPath($startupDirectory),
      [IO.Path]::GetFullPath($programsDirectory),
      [IO.Path]::GetFullPath($desktopDirectory)
    )
    $isKnownLocation = $false
    foreach ($parent in $safeParents) {
      if ($fullPath.StartsWith($parent + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
        $isKnownLocation = $true
      }
    }
    if ($isKnownLocation -and (Test-ShortcutOwnedByBangKey $fullPath $launchVbs $companionPath $ahkPath)) {
      Remove-Item -LiteralPath $fullPath -Force
    }
  }
}

function Remove-OwnedAppFiles {
  if (-not (Test-Path -LiteralPath $filesManifestPath)) { return }
  $records = @(Get-Content -LiteralPath $filesManifestPath -Raw | ConvertFrom-Json)
  foreach ($record in $records) {
    $relative = [string]$record
    if (-not $relative -or [IO.Path]::IsPathRooted($relative)) { continue }
    $fullPath = [IO.Path]::GetFullPath((Join-Path $installRoot $relative))
    $prefix = [IO.Path]::GetFullPath($installRoot) + [IO.Path]::DirectorySeparatorChar
    if (-not $fullPath.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase)) { continue }
    if (Test-Path -LiteralPath $fullPath -PathType Leaf) { Remove-Item -LiteralPath $fullPath -Force }
  }

  if (Test-Path -LiteralPath $installRoot -PathType Container) {
    Get-ChildItem -LiteralPath $installRoot -Directory -Recurse -Force |
      Sort-Object { $_.FullName.Length } -Descending |
      ForEach-Object {
        if (-not (Get-ChildItem -LiteralPath $_.FullName -Force | Select-Object -First 1)) {
          Remove-Item -LiteralPath $_.FullName -Force
        }
      }
    if (-not (Get-ChildItem -LiteralPath $installRoot -Force | Select-Object -First 1)) {
      Remove-Item -LiteralPath $installRoot -Force
    }
  }
}

if ($Uninstall) {
  if (-not (Test-Path -LiteralPath $markerPath -PathType Leaf)) {
    throw "BangKey is not installed at $installRoot; nothing was removed."
  }
  $installState = Get-Content -LiteralPath $markerPath -Raw | ConvertFrom-Json
  if ($installState.product -ne 'BangKey' -or [IO.Path]::GetFullPath($installState.installRoot) -ne [IO.Path]::GetFullPath($installRoot)) {
    throw 'The install marker did not match this BangKey installation; nothing was removed.'
  }

  $companionPath = Join-Path $installRoot 'BangKey-Windows-F12.ahk'
  $launchVbs = Join-Path $installRoot 'Launch-BangKey.vbs'
  $ahkPath = [string]$installState.autoHotkeyPath
  Get-CimInstance Win32_Process -ErrorAction SilentlyContinue |
    Where-Object {
      ($_.Name -match '^AutoHotkey(64)?\.exe$' -and $_.CommandLine -like "*$companionPath*") -or
      ($_.Name -eq 'node.exe' -and $_.CommandLine -like "*$installRoot*dist\server.cjs*")
    } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

  Remove-OwnedShortcuts $launchVbs $companionPath $ahkPath
  Remove-OwnedAppFiles
  Write-Output 'BangKey was removed. User files such as .env and logs were kept.'
  exit 0
}

$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$ahkPath = Get-AhkV2Path
if (-not $ahkPath) {
  throw 'AutoHotkey v2 was not found. Install it from https://www.autohotkey.com/ and run this installer again.'
}
$node = Get-Command node.exe -ErrorAction SilentlyContinue
if (-not $node) {
  throw 'Node.js was not found. Install the current Node.js LTS release and run this installer again.'
}
$bun = Get-Command bun.exe -ErrorAction SilentlyContinue
if (-not $bun) {
  throw 'Bun was not found. Install Bun, open the BangKey checkout, and run this installer again.'
}
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot 'node_modules\.bin\esbuild.exe'))) {
  throw 'Project dependencies are missing. Run `bun install` from the BangKey checkout, then retry.'
}

if ((Test-Path -LiteralPath $installRoot) -and -not (Test-Path -LiteralPath $markerPath)) {
  throw "$installRoot already exists without a BangKey install marker. It was left untouched. Move or inspect that folder before installing."
}

# Check shortcut collisions before building or copying anything into the install directory.
$companionPath = Join-Path $installRoot 'BangKey-Windows-F12.ahk'
$launchVbs = Join-Path $installRoot 'Launch-BangKey.vbs'
$startupShortcut = Join-Path $startupDirectory 'BangKey Typing.lnk'
if (Test-Path -LiteralPath $startupShortcut -PathType Leaf) {
  $existingStartup = Get-ShortcutObject $startupShortcut
  $startupIsBangKey = $existingStartup.TargetPath.Equals($ahkPath, [StringComparison]::OrdinalIgnoreCase) -and
    $existingStartup.Arguments -and $existingStartup.Arguments.Contains($companionPath)
  if (-not $startupIsBangKey) {
    throw "A different shortcut already uses $startupShortcut. It was left untouched. Rename it before installing BangKey."
  }
}
$preflightDesktopCandidates = @()
if (Test-Path -LiteralPath $desktopDirectory) {
  $preflightDesktopCandidates = @(Get-ChildItem -LiteralPath $desktopDirectory -Filter $shortcutName -File -Recurse -ErrorAction SilentlyContinue)
}
foreach ($candidate in $preflightDesktopCandidates) {
  $existingDesktop = Get-ShortcutObject $candidate.FullName
  if ($existingDesktop.TargetPath -notmatch 'chrome_proxy\.exe$' -and $existingDesktop.Arguments -notmatch '--app-id=' -and
      -not (Test-ShortcutOwnedByBangKey $candidate.FullName $launchVbs $companionPath $ahkPath)) {
    throw "A different shortcut already uses $($candidate.FullName). It was left untouched. Rename it before installing BangKey."
  }
}
$preflightChromeApps = Join-Path $programsDirectory 'Chrome Apps'
if (Test-Path -LiteralPath $preflightChromeApps) {
  foreach ($candidate in @(Get-ChildItem -LiteralPath $preflightChromeApps -Filter $shortcutName -File -ErrorAction SilentlyContinue)) {
    $existingStart = Get-ShortcutObject $candidate.FullName
    if ($existingStart.TargetPath -notmatch 'chrome_proxy\.exe$' -and $existingStart.Arguments -notmatch '--app-id=' -and
        -not (Test-ShortcutOwnedByBangKey $candidate.FullName $launchVbs $companionPath $ahkPath)) {
      throw "A different shortcut already uses $($candidate.FullName). It was left untouched."
    }
  }
}
$preflightStartShortcut = Join-Path $programsDirectory $shortcutName
if ((Test-Path -LiteralPath $preflightStartShortcut -PathType Leaf) -and -not (Test-Path -LiteralPath $preflightChromeApps)) {
  $existingStart = Get-ShortcutObject $preflightStartShortcut
  if ($existingStart.TargetPath -notmatch 'chrome_proxy\.exe$' -and $existingStart.Arguments -notmatch '--app-id=' -and
      -not (Test-ShortcutOwnedByBangKey $preflightStartShortcut $launchVbs $companionPath $ahkPath)) {
    throw "A different shortcut already uses $preflightStartShortcut. It was left untouched. Rename it before installing BangKey."
  }
}

Write-Output 'Building the local BangKey app...'
Push-Location $projectRoot
try {
  & $bun.Source run build
  if ($LASTEXITCODE -ne 0) { throw 'The BangKey production build failed.' }
  if (-not $DryRun) {
    & $bun.Source run generate:windows
    if ($LASTEXITCODE -ne 0) { throw 'Generating the Windows companion failed.' }
  }
  $serverBundle = Join-Path $projectRoot 'dist\server.cjs'
  & (Join-Path $projectRoot 'node_modules\.bin\esbuild.exe') `
    'server.ts' '--bundle' '--platform=node' '--format=cjs' '--packages=bundle' '--external:vite' "--outfile=$serverBundle"
  if ($LASTEXITCODE -ne 0) { throw 'Bundling the local server failed.' }
} finally {
  Pop-Location
}

if ($DryRun) {
  Write-Output 'Dry run complete. No user shortcuts, startup entries, or installed files were changed.'
  Write-Output "Would install to: $installRoot"
  Write-Output "Would use AutoHotkey: $ahkPath"
  Write-Output 'Would create or repair the BangKey desktop/Start Menu launcher and current-user tray startup shortcut.'
  exit 0
}

$newOwnedFiles = [Collections.Generic.List[string]]::new()
$filesToCopy = @(
  'desktop\windows\BangKey-Windows-F12.ahk',
  'desktop\windows\Launch-BangKey.ps1',
  'desktop\windows\Launch-BangKey.vbs'
)
foreach ($relative in $filesToCopy) {
  if (-not (Test-Path -LiteralPath (Join-Path $projectRoot $relative) -PathType Leaf)) {
    throw "Required BangKey install file was missing: $relative"
  }
}

New-Item -ItemType Directory -Path $installRoot -Force | Out-Null
$previousOwnedFiles = @()
if (Test-Path -LiteralPath $filesManifestPath) {
  $previousOwnedFiles = @(Get-Content -LiteralPath $filesManifestPath -Raw | ConvertFrom-Json)
}

$distSource = Join-Path $projectRoot 'dist'
$distTarget = Join-Path $installRoot 'dist'
New-Item -ItemType Directory -Path $distTarget -Force | Out-Null
$distFiles = Get-ChildItem -LiteralPath $distSource -File -Recurse | Where-Object { $_.Extension -ne '.map' }
foreach ($file in $distFiles) {
  $relative = $file.FullName.Substring($distSource.Length).TrimStart('\')
  $target = Join-Path $distTarget $relative
  New-Item -ItemType Directory -Path (Split-Path -Parent $target) -Force | Out-Null
  Copy-Item -LiteralPath $file.FullName -Destination $target -Force
  $newOwnedFiles.Add("dist\$relative")
}

foreach ($relative in $filesToCopy) {
  $name = Split-Path -Leaf $relative
  $target = Join-Path $installRoot $name
  Copy-Item -LiteralPath (Join-Path $projectRoot $relative) -Destination $target -Force
  $newOwnedFiles.Add($name)
}

# Remove only files listed by our previous manifest which are absent from this build.
$newOwnedSet = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
foreach ($relative in $newOwnedFiles) { [void]$newOwnedSet.Add($relative) }
foreach ($relative in $previousOwnedFiles) {
  if ($relative -and -not $newOwnedSet.Contains([string]$relative)) {
    $oldPath = [IO.Path]::GetFullPath((Join-Path $installRoot ([string]$relative)))
    $prefix = [IO.Path]::GetFullPath($installRoot) + [IO.Path]::DirectorySeparatorChar
    if ($oldPath.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $oldPath -PathType Leaf)) {
      Remove-Item -LiteralPath $oldPath -Force
    }
  }
}

$launchPs1 = Join-Path $installRoot 'Launch-BangKey.ps1'
$launchVbsArgs = '//B //NoLogo "' + $launchVbs + '"'
$wscriptPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
$shortcutRecords = [Collections.Generic.List[object]]::new()

$desktopCandidates = @()
if (Test-Path -LiteralPath $desktopDirectory) {
  $desktopCandidates = @(Get-ChildItem -LiteralPath $desktopDirectory -Filter $shortcutName -File -Recurse -ErrorAction SilentlyContinue)
}
$legacyDesktopShortcuts = [Collections.Generic.List[string]]::new()
foreach ($candidate in $desktopCandidates) {
  $shortcut = Get-ShortcutObject $candidate.FullName
  if ($shortcut.TargetPath -match 'chrome_proxy\.exe$' -or $shortcut.Arguments -match '--app-id=' -or
      (Test-ShortcutOwnedByBangKey $candidate.FullName $launchVbs $companionPath $ahkPath)) {
    $legacyDesktopShortcuts.Add($candidate.FullName)
  } else {
    throw "A different shortcut already uses $($candidate.FullName). It was left untouched. Rename it before installing BangKey."
  }
}
if ($legacyDesktopShortcuts.Count -eq 0) {
  $legacyDesktopShortcuts.Add((Join-Path $desktopDirectory $shortcutName))
}
foreach ($path in $legacyDesktopShortcuts) {
  Set-Shortcut $path $wscriptPath $launchVbsArgs $installRoot
  $shortcutRecords.Add([pscustomobject]@{ path = $path; kind = 'desktop' })
}

$chromeAppsDirectory = Join-Path $programsDirectory 'Chrome Apps'
$legacyStartShortcuts = @()
if (Test-Path -LiteralPath $chromeAppsDirectory) {
  $legacyStartShortcuts = @(Get-ChildItem -LiteralPath $chromeAppsDirectory -Filter $shortcutName -File -ErrorAction SilentlyContinue)
}
$startShortcutPath = Join-Path $programsDirectory $shortcutName
if ($legacyStartShortcuts.Count -gt 0) {
  foreach ($candidate in $legacyStartShortcuts) {
    $existingStart = Get-ShortcutObject $candidate.FullName
    if ($existingStart.TargetPath -notmatch 'chrome_proxy\.exe$' -and $existingStart.Arguments -notmatch '--app-id=' -and
        -not (Test-ShortcutOwnedByBangKey $candidate.FullName $launchVbs $companionPath $ahkPath)) {
      throw "A different shortcut already uses $($candidate.FullName). It was left untouched."
    }
    Set-Shortcut $candidate.FullName $wscriptPath $launchVbsArgs $installRoot
    $shortcutRecords.Add([pscustomobject]@{ path = $candidate.FullName; kind = 'start-menu' })
  }
} else {
  if (Test-Path -LiteralPath $startShortcutPath -PathType Leaf) {
    $existingStart = Get-ShortcutObject $startShortcutPath
    if ($existingStart.TargetPath -notmatch 'chrome_proxy\.exe$' -and $existingStart.Arguments -notmatch '--app-id=' -and
        -not (Test-ShortcutOwnedByBangKey $startShortcutPath $launchVbs $companionPath $ahkPath)) {
      throw "A different shortcut already uses $startShortcutPath. It was left untouched. Rename it before installing BangKey."
    }
  }
  Set-Shortcut $startShortcutPath $wscriptPath $launchVbsArgs $installRoot
  $shortcutRecords.Add([pscustomobject]@{ path = $startShortcutPath; kind = 'start-menu' })
}

$startupShortcut = Join-Path $startupDirectory 'BangKey Typing.lnk'
$ahkArgs = '"' + $companionPath + '"'
Set-Shortcut $startupShortcut $ahkPath $ahkArgs $installRoot
$shortcutRecords.Add([pscustomobject]@{ path = $startupShortcut; kind = 'startup' })

$installState = [pscustomobject]@{
  product = 'BangKey'
  version = '1'
  installRoot = [IO.Path]::GetFullPath($installRoot)
  autoHotkeyPath = $ahkPath
  installedAt = (Get-Date).ToString('o')
}
$installState | ConvertTo-Json | Set-Content -LiteralPath $markerPath -Encoding UTF8
$newOwnedFiles.Add('.bangkey-install.json')
$newOwnedFiles.Add('.bangkey-owned-files.json')
$newOwnedFiles.Add('.bangkey-owned-shortcuts.json')
$newOwnedFiles | ConvertTo-Json | Set-Content -LiteralPath $filesManifestPath -Encoding UTF8
$shortcutRecords | ConvertTo-Json | Set-Content -LiteralPath $shortcutsManifestPath -Encoding UTF8

Write-Output 'BangKey was installed for this Windows user.'
Write-Output "Desktop shortcut: $($legacyDesktopShortcuts[0])"
Write-Output "Startup tray helper: $startupShortcut"
Write-Output 'The editor opens in a Chrome app window at http://127.0.0.1:3000. F12 switches Bangla/English; Ctrl+Alt+V starts/stops voice typing in the focused app.'
$runningCompanion = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -match '^AutoHotkey(64)?\.exe$' -and $_.CommandLine -like "*$companionPath*" } |
  Select-Object -First 1
if (-not $runningCompanion) {
  Start-Process -FilePath $ahkPath -ArgumentList @('"' + $companionPath + '"') -WorkingDirectory $installRoot
  Write-Output 'BangKey Typing started in the tray.'
} else {
  Write-Output 'BangKey Typing is already running in the tray.'
}
Write-Output 'The tray helper will also start when you sign in to Windows.'
