# Builds WhiskerWood-Setup.exe (in the launcher folder). Run it again after changing
# install.ps1 or Setup.cs. It uses the C# compiler that comes with Windows.
$ErrorActionPreference = 'Stop'
$up  = Split-Path $PSScriptRoot
$csc = Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $csc /nologo /target:winexe /optimize+ /codepage:65001 "/out:$up\WhiskerWood-Setup.exe" `
    "/win32icon:$up\windows\whiskerwood.ico" "/win32manifest:$PSScriptRoot\app.manifest" `
    "/resource:$up\install.ps1,install.ps1" "/resource:$up\unix\whiskerwood.png,mouse.png" `
    /r:System.Windows.Forms.dll /r:System.Drawing.dll "$PSScriptRoot\Setup.cs"
if ($LASTEXITCODE -ne 0) { throw 'Build failed.' }
Get-Item "$up\WhiskerWood-Setup.exe" | Select-Object Name, Length
