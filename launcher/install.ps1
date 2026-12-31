# Installs WhiskerWood on Windows. Paste this into PowerShell:
#   irm https://raw.githubusercontent.com/msrenatajo-hub/WhiskerWood/main/launcher/install.ps1 | iex
# Running it again is safe: it repairs the install and keeps your save.
#
# For testing: $env:WHISKERWOOD_BRANCH (default main), WHISKERWOOD_NO_START=1,
#              WHISKERWOOD_HOME and WHISKERWOOD_SHORTCUTS (other folders to use)

function Install-WhiskerWood {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'   # (the built-in bar makes downloads very slow)
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $repo   = 'msrenatajo-hub/WhiskerWood'
    $branch = if ($env:WHISKERWOOD_BRANCH) { $env:WHISKERWOOD_BRANCH } else { 'main' }
    $dir    = if ($env:WHISKERWOOD_HOME) { $env:WHISKERWOOD_HOME } else { Join-Path $env:LOCALAPPDATA 'WhiskerWood' }

    Write-Host "`n  Installing WhiskerWood`n" -ForegroundColor Green
    New-Item -ItemType Directory $dir -Force | Out-Null
    try {
        foreach ($f in 'WhiskerWood.vbs', 'WhiskerWood.ps1', 'update.ps1', 'whiskerwood.ico') {
            Invoke-WebRequest "https://raw.githubusercontent.com/$repo/$branch/launcher/windows/$f" -UseBasicParsing -OutFile (Join-Path $dir $f)
        }
    } catch {
        Write-Host "  Couldn't download the launcher: $($_.Exception.Message)" -ForegroundColor Red
        return
    }
    # (an install you already have keeps its own settings)
    $config = Join-Path $dir 'config.json'
    if (-not (Test-Path $config) -or $env:WHISKERWOOD_BRANCH) {
        @{ repo = $repo; branch = $branch; token = '' } | ConvertTo-Json | Set-Content $config -Encoding ASCII
    }

    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $dir 'update.ps1') | Out-Host
    if ($LASTEXITCODE -ne 0) { return }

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
Install-WhiskerWood
