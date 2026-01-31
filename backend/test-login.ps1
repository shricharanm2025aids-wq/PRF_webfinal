# Quick Login Test Script
# Tests login with seeded user credentials

Write-Host "`n🧪 Testing Login with Seeded User Credentials`n" -ForegroundColor Cyan

# Test User 1: Rajesh Kumar
Write-Host "Testing User 1: Rajesh Kumar" -ForegroundColor Yellow
$loginData1 = @{
    phoneNumber = "9876543210"
    password = "Farmer123!"
} | ConvertTo-Json

try {
    $response1 = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginData1
    Write-Host "✅ Login successful!" -ForegroundColor Green
    Write-Host "User: $($response1.user.personalDetails.name)" -ForegroundColor Green
    Write-Host "Token received: $($response1.token.Substring(0, 20))..." -ForegroundColor Green
    Write-Host "Lands: $($response1.user.lands.Count)" -ForegroundColor Green
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n---`n"

# Test User 3: Mohammed Ali (Multiple Lands)
Write-Host "Testing User 3: Mohammed Ali (3 lands)" -ForegroundColor Yellow
$loginData2 = @{
    phoneNumber = "7654321098"
    password = "TestUser789@"
} | ConvertTo-Json

try {
    $response2 = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginData2
    Write-Host "✅ Login successful!" -ForegroundColor Green
    Write-Host "User: $($response2.user.personalDetails.name)" -ForegroundColor Green
    Write-Host "Token received: $($response2.token.Substring(0, 20))..." -ForegroundColor Green
    Write-Host "Lands: $($response2.user.lands.Count)" -ForegroundColor Green
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n---`n"

# Test User 10: Deepa Iyer
Write-Host "Testing User 10: Deepa Iyer" -ForegroundColor Yellow
$loginData3 = @{
    phoneNumber = "9012345678"
    password = "Precision2024+"
} | ConvertTo-Json

try {
    $response3 = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginData3
    Write-Host "✅ Login successful!" -ForegroundColor Green
    Write-Host "User: $($response3.user.personalDetails.name)" -ForegroundColor Green
    Write-Host "Token received: $($response3.token.Substring(0, 20))..." -ForegroundColor Green
    Write-Host "Lands: $($response3.user.lands.Count)" -ForegroundColor Green
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✨ All 3 sample logins tested!" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan
