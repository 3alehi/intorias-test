# Cypress Test Runner Script for Windows
# This script helps you run Cypress tests with proper setup

Write-Host "🚀 Starting Cypress E-commerce Tests" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Green

# Check if the development server is running
Write-Host "📡 Checking if development server is running..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -UseBasicParsing
    Write-Host "✅ Development server is running on http://localhost:3000" -ForegroundColor Green
} catch {
    Write-Host "❌ Development server is not running!" -ForegroundColor Red
    Write-Host "Please start the development server first:" -ForegroundColor Yellow
    Write-Host "npm run dev" -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "🧪 Running Cypress tests..." -ForegroundColor Yellow
Write-Host ""

# Run the tests
if ($args[0] -eq "open") {
    Write-Host "Opening Cypress Test Runner..." -ForegroundColor Cyan
    npx cypress open
} elseif ($args[0] -eq "headless") {
    Write-Host "Running tests in headless mode..." -ForegroundColor Cyan
    npx cypress run
} else {
    Write-Host "Usage:" -ForegroundColor Yellow
    Write-Host "  .\run-tests.ps1 open     - Open Cypress Test Runner (interactive)" -ForegroundColor White
    Write-Host "  .\run-tests.ps1 headless - Run tests in headless mode" -ForegroundColor White
    Write-Host ""
    Write-Host "Defaulting to headless mode..." -ForegroundColor Yellow
    npx cypress run
}

Write-Host ""
Write-Host "✅ Tests completed!" -ForegroundColor Green
