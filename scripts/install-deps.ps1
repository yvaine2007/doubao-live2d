# doubao-live2d one-shot dependency installer (Windows).
# Usage: powershell -ExecutionPolicy Bypass -File scripts\install-deps.ps1
$ErrorActionPreference = 'Stop'
$scripts = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $scripts
try {
  Write-Host '== npm install (sharp + playwright) =='
  npm install
  if ($LASTEXITCODE -ne 0) { throw 'npm install failed' }

  Write-Host '== npx playwright install chromium (QA screenshots + demo video) =='
  npx playwright install chromium
  if ($LASTEXITCODE -ne 0) { throw 'playwright chromium install failed' }

  Write-Host ''
  Write-Host '== env check =='
  node (Join-Path $scripts 'check-env.mjs')
  $rc = $LASTEXITCODE

  if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Host ''
    Write-Host '[NOTE] ffmpeg not found. Only needed for demo-video / BGM export.'
    Write-Host '       install: winget install Gyan.FFmpeg   (or: scoop install ffmpeg / choco install ffmpeg)'
  }
  exit $rc
} finally {
  Pop-Location
}