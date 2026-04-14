Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
$backendDir = Join-Path $root "backend"

Write-Host "Starting backend (FastAPI)..." -ForegroundColor Cyan

$activate = Join-Path $backendDir "venv\Scripts\Activate.ps1"
if (Test-Path $activate) {
    Write-Host "Activating venv: $activate" -ForegroundColor DarkGray
    . $activate
} else {
    Write-Host "No venv found at backend\venv. If needed:" -ForegroundColor Yellow
    Write-Host "  cd backend && python -m venv venv" -ForegroundColor Yellow
    Write-Host "  .\venv\Scripts\Activate.ps1" -ForegroundColor Yellow
    Write-Host "  pip install -r requirements.txt" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "Backend will listen on http://localhost:8000" -ForegroundColor DarkGray
Write-Host ""

uvicorn main:app --reload --host 0.0.0.0 --port 8000 --app-dir $backendDir

