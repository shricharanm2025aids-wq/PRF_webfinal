# 🔍 Pre-Deployment Checklist Script
# This script verifies your project is ready for deployment

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "PRF Technology - Deployment Check" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

$errors = 0
$warnings = 0

# Check 1: Git initialized
Write-Host "🔍 Checking Git..." -ForegroundColor Yellow
if (Test-Path ".git") {
    Write-Host "✅ Git repository initialized" -ForegroundColor Green
} else {
    Write-Host "❌ Git repository not initialized" -ForegroundColor Red
    $errors++
}

# Check 2: .gitignore exists
if (Test-Path ".gitignore") {
    Write-Host "✅ .gitignore file exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  .gitignore file missing" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Check 3: Frontend environment
Write-Host "🔍 Checking Frontend..." -ForegroundColor Yellow
if (Test-Path "package.json") {
    Write-Host "✅ Frontend package.json exists" -ForegroundColor Green
    
    # Check for build script
    $packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
    if ($packageJson.scripts.build) {
        Write-Host "✅ Build script configured: $($packageJson.scripts.build)" -ForegroundColor Green
    } else {
        Write-Host "❌ No build script in package.json" -ForegroundColor Red
        $errors++
    }
} else {
    Write-Host "❌ Frontend package.json not found" -ForegroundColor Red
    $errors++
}

if (Test-Path ".env.example") {
    Write-Host "✅ .env.example exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env.example missing" -ForegroundColor Yellow
    $warnings++
}

if (Test-Path "node_modules") {
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  Frontend dependencies not installed (run: npm install)" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Check 4: Backend environment
Write-Host "🔍 Checking Backend..." -ForegroundColor Yellow
if (Test-Path "backend\package.json") {
    Write-Host "✅ Backend package.json exists" -ForegroundColor Green
    
    # Check for build and start scripts
    $backendPackageJson = Get-Content "backend\package.json" -Raw | ConvertFrom-Json
    if ($backendPackageJson.scripts.build) {
        Write-Host "✅ Backend build script: $($backendPackageJson.scripts.build)" -ForegroundColor Green
    } else {
        Write-Host "❌ No build script in backend/package.json" -ForegroundColor Red
        $errors++
    }
    
    if ($backendPackageJson.scripts.start) {
        Write-Host "✅ Backend start script: $($backendPackageJson.scripts.start)" -ForegroundColor Green
    } else {
        Write-Host "❌ No start script in backend/package.json" -ForegroundColor Red
        $errors++
    }
} else {
    Write-Host "❌ Backend package.json not found" -ForegroundColor Red
    $errors++
}

if (Test-Path "backend\.env.example") {
    Write-Host "✅ Backend .env.example exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  Backend .env.example missing" -ForegroundColor Yellow
    $warnings++
}

if (Test-Path "backend\node_modules") {
    Write-Host "[OK] Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "[WARN] Backend dependencies not installed" -ForegroundColor Yellow
    Write-Host "       Run: cd backend; npm install" -ForegroundColor Gray
    $warnings++
}

Write-Host ""

# Check 5: TypeScript configuration
Write-Host "🔍 Checking TypeScript..." -ForegroundColor Yellow
if (Test-Path "backend\tsconfig.json") {
    Write-Host "✅ Backend tsconfig.json exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  Backend tsconfig.json missing" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Check 6: Important files
Write-Host "🔍 Checking Project Files..." -ForegroundColor Yellow
if (Test-Path "backend\src\server.ts") {
    Write-Host "✅ Backend server.ts exists" -ForegroundColor Green
} else {
    Write-Host "❌ Backend server.ts not found" -ForegroundColor Red
    $errors++
}

if (Test-Path "src\main.tsx") {
    Write-Host "✅ Frontend main.tsx exists" -ForegroundColor Green
} else {
    Write-Host "❌ Frontend main.tsx not found" -ForegroundColor Red
    $errors++
}

if (Test-Path "vite.config.ts") {
    Write-Host "✅ Vite config exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  vite.config.ts missing" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Check 7: Sensitive files (should NOT be committed)
Write-Host "🔍 Checking for Sensitive Files..." -ForegroundColor Yellow
$sensitiveFiles = @(
    "backend\.env",
    ".env",
    "backend\credentials\ee-private-key.json"
)

$foundSensitive = $false
foreach ($file in $sensitiveFiles) {
    if (Test-Path $file) {
        $foundSensitive = $true
        Write-Host "⚠️  Found: $file (ensure it's in .gitignore)" -ForegroundColor Yellow
    }
}

if (-not $foundSensitive) {
    Write-Host "✅ No sensitive files found in root (good!)" -ForegroundColor Green
}

Write-Host ""

# Summary
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "❌ Errors: $errors" -ForegroundColor $(if ($errors -eq 0) { "Green" } else { "Red" })
Write-Host "⚠️  Warnings: $warnings" -ForegroundColor $(if ($warnings -eq 0) { "Green" } else { "Yellow" })
Write-Host ""

if ($errors -eq 0) {
    Write-Host "🎉 Your project is ready for deployment!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Run: .\prepare-deployment.ps1" -ForegroundColor White
    Write-Host "2. Follow: DEPLOYMENT_GUIDE.md" -ForegroundColor White
} else {
    Write-Host "❌ Please fix the errors above before deploying" -ForegroundColor Red
    exit 1
}
