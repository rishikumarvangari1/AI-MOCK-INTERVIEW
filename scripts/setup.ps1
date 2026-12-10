# F135: One-Command Windows PowerShell Local Setup
Write-Host "Checking Node.js version..."
node -v
if (-not (Test-Path "server\.env") -and (Test-Path "server\.env.example")) {
  Copy-Item "server\.env.example" "server\.env"
  Write-Host "Created server\.env from server\.env.example — fill in your secrets before starting."
}
if (-not (Test-Path "client\.env.local") -and (Test-Path "client\.env.example")) {
  Copy-Item "client\.env.example" "client\.env.local"
  Write-Host "Created client\.env.local from client\.env.example."
}
Push-Location server; npm install; Pop-Location
Push-Location client; npm install; Pop-Location
Write-Host "Setup complete. Run 'npm run dev' in server/ and client/ to start."
