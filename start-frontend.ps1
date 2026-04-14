$ErrorActionPreference = 'Stop'

Set-Location $PSScriptRoot

Write-Host "Starting frontend (Vite)..." -ForegroundColor Cyan
Write-Host "If this is the first run, do: npm install" -ForegroundColor DarkGray
Write-Host ""

npm run dev

