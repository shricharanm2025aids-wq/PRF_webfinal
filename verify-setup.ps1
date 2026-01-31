# Setup Verification Script

Write-Host "`n╔════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   🌍 PRF Technology Setup Verification       ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

$allGood = $true

# Check 1: Backend dependencies
Write-Host "🔍 Checking backend dependencies..." -ForegroundColor Yellow
$nodeModules = Test-Path "backend\node_modules"
if ($nodeModules) {
    Write-Host "   ✅ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "   ❌ Backend dependencies missing" -ForegroundColor Red
    Write-Host "      Run: cd backend && npm install" -ForegroundColor Gray
    $allGood = $false
}

# Check 2: Frontend dependencies
Write-Host "`n🔍 Checking frontend dependencies..." -ForegroundColor Yellow
$frontendModules = Test-Path "node_modules"
if ($frontendModules) {
    Write-Host "   ✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "   ❌ Frontend dependencies missing" -ForegroundColor Red
    Write-Host "      Run: npm install" -ForegroundColor Gray
    $allGood = $false
}

# Check 3: Credentials directory
Write-Host "`n🔍 Checking credentials directory..." -ForegroundColor Yellow
$credsDir = Test-Path "backend\credentials"
if ($credsDir) {
    Write-Host "   ✅ Credentials directory exists" -ForegroundColor Green
} else {
    Write-Host "   ❌ Credentials directory missing" -ForegroundColor Red
    $allGood = $false
}

# Check 4: Service account key
Write-Host "`n🔍 Checking Google Earth Engine credentials..." -ForegroundColor Yellow
$keyFile = Test-Path "backend\credentials\ee-private-key.json"
if ($keyFile) {
    Write-Host "   ✅ Service account key found!" -ForegroundColor Green
    
    # Validate JSON
    try {
        $keyContent = Get-Content "backend\credentials\ee-private-key.json" -Raw | ConvertFrom-Json
        if ($keyContent.type -eq "service_account") {
            Write-Host "   ✅ Key file is valid JSON" -ForegroundColor Green
            Write-Host "   📧 Service Account: $($keyContent.client_email)" -ForegroundColor Cyan
            Write-Host "   🆔 Project ID: $($keyContent.project_id)" -ForegroundColor Cyan
        } else {
            Write-Host "   ⚠️  Key file format may be incorrect" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "   ❌ Key file is not valid JSON" -ForegroundColor Red
        $allGood = $false
    }
} else {
    Write-Host "   ❌ Service account key NOT found" -ForegroundColor Red
    Write-Host "      Expected: backend\credentials\ee-private-key.json" -ForegroundColor Gray
    Write-Host "      See: backend\credentials\README.md for instructions" -ForegroundColor Gray
    $allGood = $false
}

# Check 5: Configuration files
Write-Host "`n🔍 Checking configuration files..." -ForegroundColor Yellow
$envFile = Test-Path "backend\.env"
if ($envFile) {
    Write-Host "   ✅ Backend .env file exists" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  Backend .env file missing (optional)" -ForegroundColor Yellow
}

# Check 6: Core backend files
Write-Host "`n🔍 Checking backend implementation..." -ForegroundColor Yellow
$geeService = Test-Path "backend\services\gee.js"
$vegController = Test-Path "backend\controllers\vegetation.controller.js"
$vegRoutes = Test-Path "backend\routes\vegetation.routes.js"

if ($geeService -and $vegController -and $vegRoutes) {
    Write-Host "   ✅ All backend files present" -ForegroundColor Green
    Write-Host "      - services/gee.js" -ForegroundColor Gray
    Write-Host "      - controllers/vegetation.controller.js" -ForegroundColor Gray
    Write-Host "      - routes/vegetation.routes.js" -ForegroundColor Gray
} else {
    Write-Host "   ❌ Some backend files missing" -ForegroundColor Red
    $allGood = $false
}

# Final summary
Write-Host "`n╔════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   📊 Setup Status Summary                     ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

if ($allGood) {
    Write-Host "🎉 ALL CHECKS PASSED!" -ForegroundColor Green
    Write-Host "`n✅ Your system is ready to run!`n" -ForegroundColor Green
    
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Start backend:  cd backend && npm run dev" -ForegroundColor Cyan
    Write-Host "2. Start frontend: npm run dev" -ForegroundColor Cyan
    Write-Host "3. Test APIs:      node backend\test-gee-api.js`n" -ForegroundColor Cyan
} else {
    Write-Host "⚠️  SETUP INCOMPLETE" -ForegroundColor Yellow
    Write-Host "`nPlease fix the issues above before running the server.`n" -ForegroundColor Yellow
    
    if (-not $keyFile) {
        Write-Host "🔑 MOST IMPORTANT: Get your Google Earth Engine credentials!" -ForegroundColor Red
        Write-Host "   Follow: SETUP_COMPLETE.md (Step 3)`n" -ForegroundColor Yellow
    }
}

Write-Host "═══════════════════════════════════════════════════`n" -ForegroundColor Cyan
