<#
  Deploy and test helper (PowerShell)
  - Sets ENABLE_DEBUG=true for the build so debug endpoints are available
  - Rebuilds backend image, brings up db+backend, waits for /health
  - Runs create-admin inside backend container
  - Runs test-login.js inside backend container to validate login and create candidate
#>
Param(
  [string]$ComposeFile = 'docker-compose.yml',
  [int]$WaitSeconds = 120
)

Write-Output "Starting deploy-and-test (ENABLE_DEBUG=true)..."
$env:ENABLE_DEBUG = 'true'

Write-Output 'Building backend image...'
docker compose build --no-cache backend

Write-Output 'Bringing up db and backend...'
docker compose up -d db backend

Write-Output 'Waiting for backend /health to be OK (this may take a moment)...'
$end = (Get-Date).AddSeconds($WaitSeconds)
while ((Get-Date) -lt $end) {
  try {
    $r = Invoke-RestMethod -Uri http://localhost:3010/health -Method Get -TimeoutSec 2
    if ($r.status -eq 'ok') { Write-Output 'Backend healthy'; break }
  } catch {
    # ignore
  }
  Start-Sleep -Seconds 2
}

Write-Output 'Running create-admin inside backend container...'
# Ensure we call the helper script relative to this script's directory
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
& "$scriptDir\run-create-admin.ps1"

Write-Output 'Running test-login inside backend container...'
docker exec -it ai4devs-lab-ides-2510-sr-backend-1 node /app/scripts/test-login.js

Write-Output 'Done. If you want to run the frontend dev server:'
Write-Output 'cd frontend; npm install; npm start'
