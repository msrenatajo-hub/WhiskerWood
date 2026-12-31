# WhiskerWood launcher (runs hidden).
# 1. Checks GitHub quietly. If there is an update, or packages/tools are missing,
#    it opens the visible updater window and waits for it.
# 2. Starts the game server in the background and opens WhiskerWood in its own app window.
# 3. When you close the game window, it shuts the server down.

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Windows.Forms

$Home_  = $PSScriptRoot   # the folder this file is in
$Game   = Join-Path $Home_ 'game'
$Config = Get-Content (Join-Path $Home_ 'config.json') -Raw | ConvertFrom-Json
$Port   = if ($env:WHISKERWOOD_PORT) { $env:WHISKERWOOD_PORT } else { 5173 }
$Url    = "http://localhost:$Port/"

function Fail($msg) {
    [System.Windows.Forms.MessageBox]::Show($msg, 'WhiskerWood', 'OK', 'Error') | Out-Null
    exit 1
}
function Test-Up {
    try { Invoke-WebRequest $Url -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false }
}
function Stop-Server($p) {
    Start-Process taskkill.exe -ArgumentList "/PID $($p.Id) /T /F" -WindowStyle Hidden -Wait -ErrorAction SilentlyContinue
}
function Read-Text($f) { if (Test-Path $f) { (Get-Content $f -Raw).Trim() } else { '' } }

function Find-Browser {
    $cands = @(
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
    )
    foreach ($c in $cands) { if ($c -and (Test-Path $c)) { return $c } }
    return $null
}

# Opens the game in its own window (own profile, so the window stays a separate app
# and the launcher can tell when you close it). Returns the process, or $null.
function Open-GameWindow {
    $b = Find-Browser
    if (-not $b) { Start-Process $Url; return $null }
    $profileDir = Join-Path $Home_ 'window-profile'
    $args_ = @("--app=$Url", "--user-data-dir=`"$profileDir`"", '--start-fullscreen',
               '--no-first-run', '--no-default-browser-check', '--disable-sync')
    return Start-Process $b -ArgumentList $args_ -PassThru
}

# Use the computer's own Node.js if it's new enough, otherwise our private copy (update.ps1 gets it).
function Test-Node {
    $n = Get-Command node.exe -ErrorAction SilentlyContinue
    if (-not $n -or -not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { return $false }
    try { return [int]((& $n.Source -p 'process.versions.node') -split '\.')[0] -ge 18 } catch { return $false }
}
$MyNode = Join-Path $Home_ 'node'
if (-not (Test-Node) -and (Test-Path (Join-Path $MyNode 'node.exe'))) { $env:Path = "$MyNode;$env:Path" }

# --- Already running? Just open another game window. ------------------------
if (Test-Up) { Open-GameWindow | Out-Null; exit 0 }

# --- Is an update (or first-time setup) needed? -----------------------------
$need = $false
if (-not (Test-Node)) { $need = $true }
if (-not (Test-Path (Join-Path $Game 'package.json')))         { $need = $true }
if (-not (Test-Path (Join-Path $Game 'node_modules')))         { $need = $true }

if (-not $need) {
    # Packages changed since the last install?
    $lock = Join-Path $Game 'package-lock.json'
    if (-not (Test-Path $lock)) { $lock = Join-Path $Game 'package.json' }
    if ((Get-FileHash $lock).Hash -ne (Read-Text (Join-Path $Home_ 'packages.txt'))) { $need = $true }
}

if (-not $need) {
    # New version on GitHub? (small, quick check; offline = just play what we have)
    try {
        $h = @{ 'User-Agent' = 'WhiskerWood-launcher' }
        if ($Config.token) { $h['Authorization'] = "token $($Config.token)" }
        $latest = (Invoke-RestMethod "https://api.github.com/repos/$($Config.repo)/commits/$($Config.branch)" -Headers $h -TimeoutSec 15).sha
        if ($latest -ne (Read-Text (Join-Path $Home_ 'version.txt'))) { $need = $true }
    } catch { }
}

if ($need) {
    $p = Start-Process powershell.exe -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$Home_\update.ps1`"" -WorkingDirectory $Home_ -PassThru -Wait
    if ($p.ExitCode -ne 0) { exit 1 }   # the updater already showed what went wrong
}

# (the updater may have only just added our private Node.js)
if (-not (Test-Node) -and (Test-Path (Join-Path $MyNode 'node.exe'))) { $env:Path = "$MyNode;$env:Path" }
if (-not (Test-Node)) { Fail 'Node.js was not found. Install the LTS version from https://nodejs.org, then open WhiskerWood again.' }
$npm = (Get-Command npm.cmd).Source

# --- Start the game server in the background --------------------------------
$log = Join-Path $Home_ 'server.log'
# Small FPS readout: added by a launcher-only Vite config.
$cfgArg = ''
if (Test-Path (Join-Path $Game 'launcher\ww-launcher.vite.config.mjs')) {
    $cfgArg = ' --config launcher/ww-launcher.vite.config.mjs'
}
$server = Start-Process cmd.exe -ArgumentList "/c `"`"$npm`" run dev -- --port $Port --strictPort$cfgArg > `"$log`" 2>&1`"" `
          -WorkingDirectory $Game -WindowStyle Hidden -PassThru

$up = $false
for ($i = 0; $i -lt 120; $i++) {
    if (Test-Up) { $up = $true; break }
    if ($server.HasExited) { break }
    Start-Sleep -Milliseconds 500
}
if (-not $up) {
    Stop-Server $server
    $tail = if (Test-Path $log) { (Get-Content $log -Tail 15) -join "`n" } else { '' }
    Fail "The game didn't start.`n`n$tail"
}

# --- Open the game window; when it closes, stop the server ------------------
$win = Open-GameWindow
if ($win) {
    $win.WaitForExit()
    # The browser can hand the window to a helper process; wait until no window
    # with our profile is left before shutting down.
    $profileDir = Join-Path $Home_ 'window-profile'
    do {
        Start-Sleep -Seconds 2
        $left = Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" -ErrorAction SilentlyContinue |
                Where-Object { $_.CommandLine -and $_.CommandLine.Contains($profileDir) }
    } while ($left)
} else {
    # No Edge/Chrome: opened in the default browser, so we can't tell when it closes.
    [System.Windows.Forms.MessageBox]::Show('WhiskerWood is running in your browser. Click OK when you are done playing to stop the game.', 'WhiskerWood') | Out-Null
}

Stop-Server $server
