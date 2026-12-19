<#
.SYNOPSIS
  Builds the Linux AppImage (dist\TikTokLiveOverlay-<version>.AppImage) from Windows
  using native Linux npm in WSL2 (preferred) or Docker (electronuserland/builder:20).
#>
$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$pkg = Get-Content (Join-Path $scriptDir 'package.json') -Raw | ConvertFrom-Json
$version = $pkg.version

Write-Host "Building Linux AppImage v$version for TikTokLiveOverlay..." -ForegroundColor Cyan

# Convert Windows path (e.g. f:\Development\TikTokLiveOverlay) to WSL path (/mnt/f/Development/TikTokLiveOverlay)
$drive = $scriptDir.Substring(0, 1).ToLower()
$rest = ($scriptDir.Substring(2) -replace '\\', '/')
$wslPath = "/mnt/$drive$rest"

# Option 1: Try WSL2 with NATIVE Linux node/npm (ignore Windows /mnt/* interop npm)
$wslCmd = Get-Command wsl.exe -ErrorAction SilentlyContinue
if ($wslCmd) {
    $hasNativeLinuxNpm = $false
    try {
        $npmPath = (& wsl.exe bash -lc "command -v npm 2>/dev/null" 2>$null | Out-String).Trim()
        if ($npmPath -and -not $npmPath.StartsWith('/mnt/')) {
            $hasNativeLinuxNpm = $true
        }
    } catch {}

    if ($hasNativeLinuxNpm) {
        Write-Host "Using WSL2 native Linux Node/npm ($npmPath)..." -ForegroundColor Green
        $wslScript = @'
set -e
WSL_SRC="__WSL_PATH__"
BUILD_DIR="$HOME/.cache/tiktok-live-overlay-linux-build"
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"
cp -r "$WSL_SRC/package.json" "$WSL_SRC/main.js" "$WSL_SRC/integrations.js" "$WSL_SRC/preload.js" "$WSL_SRC/renderer.js" "$WSL_SRC/index.html" "$WSL_SRC/styles.css" "$WSL_SRC/assets" "$BUILD_DIR/"
cd "$BUILD_DIR"
npm install --no-audit --no-fund
npm run build:linux
mkdir -p "$WSL_SRC/dist"
cp -f "$BUILD_DIR/dist/"*.AppImage "$WSL_SRC/dist/"
echo "AppImage copied to $WSL_SRC/dist/"
'@
        $wslScript = ($wslScript.Replace('__WSL_PATH__', $wslPath) -replace "`r", "")
        # Windows PowerShell 5.1 mangles quotes in native-exe args, so run the script from a file.
        $shFile = Join-Path $scriptDir 'dist\.build-appimage.sh'
        New-Item -ItemType Directory -Force (Split-Path $shFile) | Out-Null
        [System.IO.File]::WriteAllText($shFile, $wslScript, (New-Object System.Text.UTF8Encoding($false)))
        $ErrorActionPreference = 'Continue'
        & wsl.exe bash -l "$wslPath/dist/.build-appimage.sh" 2>&1 | ForEach-Object { "$_" }
        $ErrorActionPreference = 'Stop'
        Remove-Item $shFile -Force -ErrorAction SilentlyContinue
        if ($LASTEXITCODE -eq 0) {
            $outFile = Join-Path $scriptDir "dist\TikTokLiveOverlay-$version.AppImage"
            Write-Host "`nDone! Created: $outFile" -ForegroundColor Green
            exit 0
        }
    }
}

# Option 2: Fallback to Docker (electronuserland/builder:20)
$dockerCmd = Get-Command docker.exe -ErrorAction SilentlyContinue
if ($dockerCmd) {
    Write-Host "Using Docker (electronuserland/builder:20)..." -ForegroundColor Green
    $dockerScript = @'
set -e
BUILD_DIR=/tmp/tiktok-live-overlay-build
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"
cp -r /project/package.json /project/main.js /project/integrations.js /project/preload.js /project/renderer.js /project/index.html /project/styles.css /project/assets "$BUILD_DIR/"
cd "$BUILD_DIR"
npm install --no-audit --no-fund
npm run build:linux
mkdir -p /project/dist
cp -f "$BUILD_DIR/dist/"*.AppImage /project/dist/
echo "AppImage copied to /project/dist/"
'@
    $dockerScript = ($dockerScript -replace "`r", "")
    $ErrorActionPreference = 'Continue'
    & docker run --rm -v "${scriptDir}:/project" electronuserland/builder:20 bash -c $dockerScript 2>&1 | ForEach-Object { "$_" }
    $ErrorActionPreference = 'Stop'
    if ($LASTEXITCODE -eq 0) {
        $outFile = Join-Path $scriptDir "dist\TikTokLiveOverlay-$version.AppImage"
        Write-Host "`nDone! Created: $outFile" -ForegroundColor Green
        exit 0
    }
}

Write-Host @"
Could not build AppImage automatically because electron-builder requires a native Linux environment (WSL2 with Linux Node.js, or Docker Desktop running).

To build it on Windows:
  Option A (WSL2): Install native Linux Node.js inside WSL:
    wsl -e bash -lc "sudo apt update && sudo apt install -y nodejs npm"
    Then re-run: .\build-linux-appimage.ps1

  Option B (Docker): Start Docker Desktop and re-run:
    .\build-linux-appimage.ps1
"@ -ForegroundColor Yellow
exit 1
