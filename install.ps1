$ErrorActionPreference = "Stop"

$DreamVersion = "0.1.0-alpha.12"
$DreamPackage = "i-got-dream-$DreamVersion.tgz"
$DreamPackageUrl = "https://github.com/kramzzzy/I-got-dream/releases/download/v$DreamVersion/$DreamPackage"
$DreamTempFile = Join-Path ([System.IO.Path]::GetTempPath()) $DreamPackage

Write-Host ""
Write-Host "  DREAM / Windows installer" -ForegroundColor Cyan
Write-Host "  Installing v$DreamVersion..." -ForegroundColor DarkGray
Write-Host ""

if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js is required before Dream can be installed." -ForegroundColor Red
    Write-Host "Download the LTS version from https://nodejs.org and run this installer again."
    throw "npm was not found."
}

try {
    Invoke-WebRequest -UseBasicParsing -Uri $DreamPackageUrl -OutFile $DreamTempFile
    & npm.cmd install --global $DreamTempFile

    if ($LASTEXITCODE -ne 0) {
        throw "npm could not install Dream."
    }
}
finally {
    Remove-Item -LiteralPath $DreamTempFile -Force -ErrorAction SilentlyContinue
}

Write-Host ""
Write-Host "  Dream is installed." -ForegroundColor Green
Write-Host "  Open Command Prompt and type: dream" -ForegroundColor White
Write-Host ""
