# WhiskerWood updater (shown only when there is something to download or install).
# Gets the newest version from GitHub (only what changed) and installs packages if they changed.

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Host.UI.RawUI.WindowTitle = 'WhiskerWood - updating'

$Home_  = $PSScriptRoot   # the folder this file is in
$Game   = Join-Path $Home_ 'game'
$Config = Get-Content (Join-Path $Home_ 'config.json') -Raw | ConvertFrom-Json
$Port   = if ($env:WHISKERWOOD_PORT) { $env:WHISKERWOOD_PORT } else { 5173 }
$Url    = "http://localhost:$Port/"

function Say($msg, $color = 'Gray') { Write-Host "  $msg" -ForegroundColor $color }
function Fail($msg) {
    if ($env:WHISKERWOOD_QUIET) { Write-Host "  $msg"; exit 1 }   # (tests: nobody is there to press Enter)
    Write-Host ""; Write-Host "  $msg" -ForegroundColor Red; Write-Host ""
    Read-Host '  Press Enter to close'; exit 1
}
# One-line progress bar. $total = 0 means size unknown; $approx = size is a guess.
function Show-Bar($label, $done, $total, $unit, $extra, [switch]$approx) {
    $w = 28
    if ($total -gt 0) {
        $f = [math]::Min(1.0, $done / $total)
        if ($approx) { $f = [math]::Min(0.99, $f) }
        $n = [int]($f * $w)
        $bar = ('#' * $n) + ('-' * ($w - $n))
        $pct = '{0,3}%' -f [int]($f * 100)
        $line = "  $label [$bar] $pct $extra"
    } else {
        $spin = '|/-\'[[int64]([DateTime]::Now.Ticks / 2000000) % 4]
        $line = "  $label $spin $extra"
    }
    Write-Host -NoNewline ("`r" + $line.PadRight(78))
}

# Download with a live bar: MB received, speed, and % when the size is known (or guessed).
function Save-WithProgress($uri, $hdrs, $out, [int64]$guess) {
    $req = [Net.HttpWebRequest]::Create($uri)
    $req.UserAgent = 'WhiskerWood-launcher'
    $req.Timeout = 60000; $req.ReadWriteTimeout = 120000
    foreach ($k in $hdrs.Keys) { if ($k -ne 'User-Agent') { $req.Headers[$k] = $hdrs[$k] } }
    Write-Host -NoNewline '  Waiting for the download to start (can take a minute)...'
    $resp = $req.GetResponse()
    $known = $resp.ContentLength -gt 0
    $total = if ($known) { $resp.ContentLength } else { $guess }
    $in = $resp.GetResponseStream()
    $fs = [IO.File]::Create($out)
    $buf = New-Object byte[] 262144
    $done = [int64]0; $sw = [Diagnostics.Stopwatch]::StartNew(); $next = 0
    try {
        while (($n = $in.Read($buf, 0, $buf.Length)) -gt 0) {
            $fs.Write($buf, 0, $n); $done += $n
            if ($sw.ElapsedMilliseconds -ge $next) {
                $next = $sw.ElapsedMilliseconds + 200
                $mbps = ($done / 1MB) / [math]::Max(0.1, $sw.Elapsed.TotalSeconds)
                $of = if ($total -gt 0) { ' / {0:N0}' -f ($total / 1MB) } else { '' }
                $extra = '{0:N1}{1} MB  {2:N1} MB/s' -f ($done / 1MB), $of, $mbps
                Show-Bar 'Downloading' $done $total 'MB' $extra -approx:(-not $known)
            }
        }
    } finally { $fs.Close(); $in.Close(); $resp.Close() }
    Show-Bar 'Downloading' 1 1 'MB' ('{0:N1} MB  done' -f ($done / 1MB))
    Write-Host ''
    return $done
}

# Unzip file by file with a bar.
function Expand-WithProgress($zipPath, $dest) {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    New-Item -ItemType Directory $dest -Force | Out-Null
    $root = [IO.Path]::GetFullPath($dest).TrimEnd('\') + '\'
    $z = [IO.Compression.ZipFile]::OpenRead($zipPath)
    try {
        $all = $z.Entries; $count = $all.Count; $i = 0
        $sw = [Diagnostics.Stopwatch]::StartNew(); $next = 0
        foreach ($e in $all) {
            $i++
            $target = [IO.Path]::GetFullPath((Join-Path $dest ($e.FullName -replace '/', '\')))
            if (-not $target.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)) { continue }
            if ($e.FullName.EndsWith('/')) { New-Item -ItemType Directory $target -Force | Out-Null }
            else {
                New-Item -ItemType Directory ([IO.Path]::GetDirectoryName($target)) -Force | Out-Null
                [IO.Compression.ZipFileExtensions]::ExtractToFile($e, $target, $true)
            }
            if ($sw.ElapsedMilliseconds -ge $next -or $i -eq $count) {
                $next = $sw.ElapsedMilliseconds + 200
                Show-Bar 'Unpacking  ' $i $count 'files' ("$i / $count files")
            }
        }
    } finally { $z.Dispose() }
    Write-Host ''
}

function Test-Up {
    try { Invoke-WebRequest $Url -UseBasicParsing -TimeoutSec 2 | Out-Null; return $true } catch { return $false }
}

# --- Never lose what somebody made ------------------------------------------
# Your progress is in window-profile, which updates never touch. But the F2 editor and
# the Idea Book save inside the game folder, and an update replaces that. So anything
# that was changed there is copied to Documents\WhiskerWood Backups first.
$Stamp   = Get-Date -Format 'yyyy-MM-dd HH.mm.ss'
$Backups = if ($env:WHISKERWOOD_BACKUPS) { $env:WHISKERWOOD_BACKUPS } else { Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'WhiskerWood Backups' }
function Save-MyChanges($names) {
    # (these are only things the launcher and npm write themselves)
    $names = @($names | Where-Object { $_ -and 'ww-fps.js', 'ww-launcher.vite.config.mjs', 'package-lock.json' -notcontains $_ })
    $names = @($names | Where-Object { Test-Path -LiteralPath (Join-Path $Game $_) -PathType Leaf })
    if (-not $names.Count) { return }
    $to = Join-Path $Backups "$Stamp game files"
    try {
        foreach ($n in $names) {
            $target = Join-Path $to $n
            New-Item -ItemType Directory (Split-Path $target) -Force | Out-Null
            Copy-Item -LiteralPath (Join-Path $Game $n) $target -Force
        }
    } catch { Fail "Stopped, because your changed game files couldn't be backed up: $($_.Exception.Message)" }
    Say "Some game files were changed on this computer. Copies are in: $to" 'Yellow'
}

Write-Host ""
Write-Host "  WhiskerWood" -ForegroundColor Green
Write-Host ""


# --- Node.js -----------------------------------------------------------------
# Use the computer's own Node.js if it's new enough, otherwise our private copy (update.ps1 gets it).
function Test-Node {
    $n = Get-Command node.exe -ErrorAction SilentlyContinue
    if (-not $n -or -not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) { return $false }
    try { return [int]((& $n.Source -p 'process.versions.node') -split '\.')[0] -ge 18 } catch { return $false }
}
$MyNode = Join-Path $Home_ 'node'
if (-not (Test-Node) -and (Test-Path (Join-Path $MyNode 'node.exe'))) { $env:Path = "$MyNode;$env:Path" }
if (-not (Test-Node)) {
    # No Node.js? Put a private copy in our own folder: no administrator, nothing else on the PC changes.
    $cpu = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
    $cpu = @{ AMD64 = 'x64'; ARM64 = 'arm64' }[$cpu]
    if (-not $cpu) { Fail 'WhiskerWood needs a 64-bit version of Windows.' }
    Say 'Getting Node.js, which runs the game (one time only)...' 'Cyan'
    $dist = 'https://nodejs.org/dist/latest-v24.x'
    $zip  = Join-Path $Home_ 'node.zip'
    $tmp  = Join-Path $Home_ 'node.new'
    try {
        $sums = (Invoke-WebRequest "$dist/SHASUMS256.txt" -UseBasicParsing -TimeoutSec 30).Content
        if ($sums -is [byte[]]) { $sums = [Text.Encoding]::ASCII.GetString($sums) }
        if ($sums -notmatch "(?m)^([0-9a-f]{64})\s+(node-v[0-9.]+-win-$cpu)\.zip\s*$") { throw 'no download for this computer was found' }
        $want = $Matches[1]; $name = $Matches[2]
        Save-WithProgress "$dist/$name.zip" @{} $zip 0 | Out-Null
        if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $want) { throw 'the download was damaged' }
        if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        [IO.Compression.ZipFile]::ExtractToDirectory($zip, $tmp)
        if (Test-Path $MyNode) { Remove-Item $MyNode -Recurse -Force }
        Move-Item (Join-Path $tmp $name) $MyNode
        Remove-Item $tmp, $zip -Recurse -Force
    } catch { Fail "Couldn't set up Node.js ($($_.Exception.Message)). Check your internet and try again, or install it from https://nodejs.org." }
    $env:Path = "$MyNode;$env:Path"
    if (-not (Test-Node)) { Fail "Node.js won't run on this computer. Install it from https://nodejs.org, then try again." }
    Say 'Node.js is ready.' 'Green'
}
$npm = (Get-Command npm.cmd).Source

# --- Get the newest version from GitHub ------------------------------------
$headers = @{ 'User-Agent' = 'WhiskerWood-launcher' }
if ($Config.token) { $headers['Authorization'] = "token $($Config.token)" }
$repo   = $Config.repo
$branch = $Config.branch
$shaFile = Join-Path $Home_ 'version.txt'
$current = if (Test-Path $shaFile) { (Get-Content $shaFile -Raw).Trim() } else { '' }

# Git is preferred: it keeps the game folder and downloads only the files that changed.
function Find-Git {
    $g = (Get-Command git.exe -ErrorAction SilentlyContinue).Source
    if (-not $g -and (Test-Path "$env:ProgramFiles\Git\cmd\git.exe")) { $g = "$env:ProgramFiles\Git\cmd\git.exe" }
    return $g
}
$git = Find-Git
$gitTried = Join-Path $Home_ 'git-install-tried.txt'
if (-not $git -and -not (Test-Path $gitTried) -and (Get-Command winget -ErrorAction SilentlyContinue)) {
    Say 'Installing Git so future updates only download what changed (one time only)...' 'Yellow'
    Set-Content $gitTried (Get-Date)
    winget install --id Git.Git -e --silent --accept-package-agreements --accept-source-agreements | Out-Host
    $git = Find-Git
}

if ($git) {
    $auth = @()
    if ($Config.token) {
        $b64 = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("x-access-token:$($Config.token)"))
        $auth = @('-c', "http.https://github.com/.extraheader=Authorization: Basic $b64")
    }
    New-Item -ItemType Directory $Game -Force | Out-Null
    if (-not (Test-Path (Join-Path $Game '.git'))) {
        & $git -C $Game init -q
        & $git -C $Game remote add origin "https://github.com/$repo.git"
    } else {
        & $git -C $Game remote set-url origin "https://github.com/$repo.git"
    }
    $have = "$(& $git -C $Game rev-parse -q --verify HEAD)".Trim()

    Say "Checking GitHub ($repo) for updates..."
    if (-not $have) { Say 'First download - this one is the big one; after this only changes are fetched.' 'Cyan' }
    & $git @auth -C $Game fetch --depth 1 --progress origin $branch
    if ($LASTEXITCODE -ne 0) {
        if (-not $have) { Fail "Could not download '$repo' from GitHub. If the repo is private, re-run the installer and give it an access token." }
        Say 'Could not reach GitHub - starting the version you already have.' 'Yellow'
    } else {
        $new = "$(& $git -C $Game rev-parse FETCH_HEAD)".Trim()
        if ($new -ne $have) {
            Say "Updating to the newest version ($($new.Substring(0,7)))..." 'Cyan'
            # (downloaded without Git before? then compare with the new version instead)
            if (-not $have) { & $git -C $Game reset -q FETCH_HEAD | Out-Null }
            [Console]::OutputEncoding = [Text.Encoding]::UTF8   # (so names with accents or emoji survive)
            $changed = @(& $git -C $Game -c core.quotepath=false diff --name-only HEAD)
            if ($LASTEXITCODE -ne 0) { Fail "Stopped, because Git couldn't check the game folder for your changes." }
            $changed += @(& $git -C $Game -c core.quotepath=false ls-files --others --exclude-standard)
            if ($LASTEXITCODE -ne 0) { Fail "Stopped, because Git couldn't check the game folder for your changes." }
            Save-MyChanges $changed
            # (commits made in here stay reachable on a branch of their own)
            if ($have -and $have -ne $current) { & $git -C $Game branch "backup-$($Stamp -replace '[ .]', '-')" $have }
            & $git -C $Game reset -q --hard FETCH_HEAD
            if ($LASTEXITCODE -ne 0) { Fail 'The update could not be put in place. Close WhiskerWood and anything using its folder, then try again.' }
            & $git -C $Game clean -fdq -e node_modules
            Say 'Updated.' 'Green'
        } else {
            Say 'You already have the newest version.' 'Green'
        }
        Set-Content $shaFile $new
    }
} else {
    # No Git: fall back to downloading the whole game as a zip, only when it changed.

    $latest = $null
    try {
        Say "Checking GitHub ($repo) for updates..."
        $latest = (Invoke-RestMethod "https://api.github.com/repos/$repo/commits/$branch" -Headers $headers -TimeoutSec 20).sha
    } catch {
        $code = $_.Exception.Response.StatusCode.value__
        if (-not $current) {
            if ($code -eq 404) { Fail "GitHub says '$repo' was not found. If the repo is private, re-run the installer and give it an access token." }
            Fail "Could not reach GitHub: $($_.Exception.Message)"
        }
        Say "Could not reach GitHub - starting the version you already have." 'Yellow'
    }

    if ($latest -and $latest -ne $current) {
        Say "Downloading the newest version ($($latest.Substring(0,7)))..." 'Cyan'
        $tmp = Join-Path $env:TEMP "whiskerwood-$([guid]::NewGuid().ToString('N'))"
        New-Item -ItemType Directory $tmp | Out-Null
        $zip = Join-Path $tmp 'game.zip'
        $sizeFile = Join-Path $Home_ 'lastsize.txt'
        $guess = if (Test-Path $sizeFile) { [int64]((Get-Content $sizeFile -Raw).Trim()) } else { 0 }
        try {
            $got = Save-WithProgress "https://api.github.com/repos/$repo/zipball/$latest" $headers $zip $guess
        } catch { Fail "The download failed: $($_.Exception.Message)" }
        Set-Content $sizeFile $got
        Say 'Unpacking...' 'Cyan'
        Expand-WithProgress $zip (Join-Path $tmp 'x')
        $src = Get-ChildItem (Join-Path $tmp 'x') -Directory | Select-Object -First 1

        # Anything written after the last update is somebody's own change.
        if ($current -and (Test-Path $Game)) {
            $since = (Get-Item $shaFile).LastWriteTimeUtc
            $root  = (Get-Item $Game).FullName.TrimEnd('\') + '\'
            Save-MyChanges @(Get-ChildItem $Game -Force | Where-Object { 'node_modules', 'dist', '.git' -notcontains $_.Name } |
                ForEach-Object { if ($_.PSIsContainer) { Get-ChildItem $_.FullName -Recurse -File -Force } else { $_ } } |
                Where-Object { $_.LastWriteTimeUtc -gt $since } | ForEach-Object { $_.FullName.Substring($root.Length) })
        }

        # Swap in the new files, keeping installed packages (node_modules) to save time.
        New-Item -ItemType Directory $Game -Force | Out-Null
        Get-ChildItem $Game -Force | Where-Object { $_.Name -ne 'node_modules' } | Remove-Item -Recurse -Force
        Get-ChildItem $src.FullName -Force | Move-Item -Destination $Game -Force
        Remove-Item $tmp -Recurse -Force
        Set-Content $shaFile $latest
        Say 'Updated.' 'Green'
    } elseif ($latest) {
        Say 'You already have the newest version.' 'Green'
    }
}

if (-not (Test-Path (Join-Path $Game 'package.json'))) { Fail 'The game files are missing. Check the repo name and try again.' }

# --- The launcher updates itself too (from the game's launcher\windows folder) ---
$mine = Join-Path $Game 'launcher\windows'
if (Test-Path $mine) { Copy-Item (Join-Path $mine '*') $Home_ -Force }

# --- Install packages only when they changed --------------------------------
Set-Location $Game
$lock = if (Test-Path 'package-lock.json') { 'package-lock.json' } else { 'package.json' }
$lockHash = (Get-FileHash $lock).Hash
$hashFile = Join-Path $Home_ 'packages.txt'
$oldHash = if (Test-Path $hashFile) { (Get-Content $hashFile -Raw).Trim() } else { '' }
if ($lockHash -ne $oldHash -or -not (Test-Path 'node_modules')) {
    Say 'Installing game packages (only when they change)...' 'Cyan'
    & $npm install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { Fail 'Package install failed (see the messages above).' }
    Set-Content $hashFile $lockHash
}

Write-Host ""
Say 'All set - starting WhiskerWood...' 'Green'
Start-Sleep -Seconds 2
exit 0
