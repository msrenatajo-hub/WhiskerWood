# Installs WhiskerWood on Windows. Double-click WhiskerWood-Setup.exe (this script is
# inside it), or paste this into PowerShell:
#   irm https://raw.githubusercontent.com/msrenatajo-hub/WhiskerWood/main/launcher/install.ps1 | iex
#
# Already installed? It updates that install. Your progress is never moved or changed,
# and a spare copy of it goes in Documents\WhiskerWood Backups first.
#
# For testing: $env:WHISKERWOOD_BRANCH (default main), WHISKERWOOD_NO_START=1, WHISKERWOOD_QUIET=1,
#              WHISKERWOOD_HOME, WHISKERWOOD_SHORTCUTS and WHISKERWOOD_BACKUPS (other folders to use)

function Install-WhiskerWood {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'   # (the built-in bar makes downloads very slow)
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $repo    = 'msrenatajo-hub/WhiskerWood'
    $branch  = if ($env:WHISKERWOOD_BRANCH) { $env:WHISKERWOOD_BRANCH } else { 'main' }
    $dir     = if ($env:WHISKERWOOD_HOME) { $env:WHISKERWOOD_HOME } else { Join-Path $env:LOCALAPPDATA 'WhiskerWood' }
    $backups = if ($env:WHISKERWOOD_BACKUPS) { $env:WHISKERWOOD_BACKUPS } else { Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'WhiskerWood Backups' }
    $files   = 'WhiskerWood.vbs', 'WhiskerWood.ps1', 'update.ps1', 'whiskerwood.ico'

    Write-Host "`n  Installing WhiskerWood`n" -ForegroundColor Green

    # Get the launcher first: if there's no internet, nothing has been touched yet.
    $new = Join-Path $env:TEMP "whiskerwood-$([guid]::NewGuid().ToString('N'))"
    New-Item -ItemType Directory $new | Out-Null
    try {
        foreach ($f in $files) { Invoke-WebRequest "https://raw.githubusercontent.com/$repo/$branch/launcher/windows/$f" -UseBasicParsing -OutFile (Join-Path $new $f) }
    } catch { throw "Couldn't download the launcher. Check your internet and try again. ($($_.Exception.Message))" }

    # Playing right now? Wait until the game is closed, so the save is finished being written.
    $window = Join-Path $dir 'window-profile'
    $server = Join-Path $dir 'game\'
    function Find-Running($names, $text) {
        @(Get-CimInstance Win32_Process | Where-Object { $names -contains $_.Name -and $_.CommandLine -and $_.CommandLine.IndexOf($text, [StringComparison]::OrdinalIgnoreCase) -ge 0 })
    }
    if (Find-Running @('msedge.exe', 'chrome.exe') $window) {
        Write-Host '  WhiskerWood is open. Save and close the game, and this will carry on by itself...' -ForegroundColor Yellow
        while (Find-Running @('msedge.exe', 'chrome.exe') $window) { Start-Sleep -Seconds 1 }
        Start-Sleep -Seconds 5   # (the launcher tidies up after itself)
    }
    # (a game server left behind with no window would block the update)
    Find-Running @('node.exe', 'esbuild.exe') $server | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }

    # A spare copy of the progress. The real one stays exactly where it is.
    $save = Join-Path $window 'Default\Local Storage'
    if (Test-Path $save) {
        $spare = Join-Path $backups "$(Get-Date -Format 'yyyy-MM-dd HH.mm.ss') progress"
        New-Item -ItemType Directory $spare -Force | Out-Null
        Copy-Item $save $spare -Recurse
        Write-Host "  Found your progress. It's staying put, and a spare copy is in:`n    $spare" -ForegroundColor Cyan
    }

    New-Item -ItemType Directory $dir -Force | Out-Null
    foreach ($f in $files) { Copy-Item (Join-Path $new $f) (Join-Path $dir $f) -Force }
    # (an install you already have keeps its own settings)
    $config = Join-Path $dir 'config.json'
    if (-not (Test-Path $config) -or $env:WHISKERWOOD_BRANCH) {
        @{ repo = $repo; branch = $branch; token = '' } | ConvertTo-Json | Set-Content $config -Encoding ASCII
    }

    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $dir 'update.ps1') | Out-Host
    if ($LASTEXITCODE -ne 0) { throw 'The game itself could not be downloaded or set up. Nothing was lost - just run this again.' }

    # Desktop and Start menu shortcuts, with the mouse icon
    $places = if ($env:WHISKERWOOD_SHORTCUTS) { @($env:WHISKERWOOD_SHORTCUTS) } else { @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) }
    $shell = New-Object -ComObject WScript.Shell
    foreach ($place in $places) {
        $s = $shell.CreateShortcut((Join-Path $place 'WhiskerWood.lnk'))
        $s.TargetPath = Join-Path $env:SystemRoot 'System32\wscript.exe'
        $s.Arguments = '"' + (Join-Path $dir 'WhiskerWood.vbs') + '"'
        $s.WorkingDirectory = $dir
        $s.IconLocation = (Join-Path $dir 'whiskerwood.ico') + ',0'
        $s.Description = 'Play WhiskerWood (updates from GitHub each time)'
        $s.Save()
    }
    Write-Host "`n  Done! Double-click WhiskerWood on your desktop to play.`n" -ForegroundColor Green
    if (-not $env:WHISKERWOOD_NO_START) { Start-Process wscript.exe -ArgumentList ('"' + (Join-Path $dir 'WhiskerWood.vbs') + '"') }
}
try { Install-WhiskerWood; $code = 0 } catch {
    Write-Host "`n  $($_.Exception.Message)`n" -ForegroundColor Red
    $code = 1
}
# (only when run as a file: "exit" would close the window of somebody who pasted the command)
if ($PSCommandPath) {
    if ($code -and -not $env:WHISKERWOOD_QUIET) { Read-Host '  Press Enter to close' | Out-Null }
    exit $code
}
