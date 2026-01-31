# Pre-Deployment Checklist Script
# This script verifies your project is ready for deployment

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "PRF Technology - Deployment Check" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

$errors = 0
$warnings = 0

# Check 1: Git initialized
Write-Host "[CHECK] Git Repository..." -ForegroundColor Yellow
if (Test-Path ".git") {
    Write-Host "[OK] Git repository initialized" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Git repository not initialized" -ForegroundColor Red
    Write-Host "        Run: git init" -ForegroundColor Gray
    $errors++
}

# Check 2: .gitignore exists
if (Test-Path ".gitignore") {
    Write-Host "[OK] .gitignore file exists" -ForegroundColor Green
} else {
    Write-Host "[WARN] .gitignore file missing" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Check 3: Frontend environment
Write-Host "[CHECK] Frontend Configuration..." -ForegroundColor Yellow
if (Test-Path "package.json") {
    Write-Host "[OK] Frontend package.json exists" -ForegroundColor Green
    
    $packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
    if ($packageJson.scripts.build) {
        Write-Host "[OK] Build script: $($packageJson.scripts.build)" -ForegroundColor Green
    } else {
        Write-Host "[ERROR] No build script in package.json" -ForegroundColor Red
        $errors++
    }
} else {
    Write-Host "[ERROR] Frontend package.json not found" -ForegroundColor Red
    $errors++
}

if (Test-Path ".env.example") {
    Write-Host "[OK] .env.example exists" -ForegroundColor Green
} else {
    Write-Host "[WARN] .env.example missing" -ForegroundColor Yellow
    $warnings++
}

if (Test-Path "node_modules") {
    Write-Host "[OK] Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "[WARN] Frontend dependencies not installed" -ForegroundColor Yellow
    Write-Host "       Run: npm install" -ForegroundColor Gray
    $warnings++
}

Write-Host ""

# Check 4: Backend environment
Write-Host "[CHECK] Backend Configuration..." -ForegroundColor Yellow
if (Test-Path "backend\package.json") {
    Write-Host "[OK] Backend package.json exists" -ForegroundColor Green
    
    $backendPackageJson = Get-Content "backend\package.json" -Raw | ConvertFrom-Json
    if ($backendPackageJson.scripts.build) {
        Write-Host "[OK] Backend build script: $($backendPackageJson.scripts.build)" -ForegroundColor Green
    } else {
        Write-Host "[ERROR] No build script in backend/package.json" -ForegroundColor Red
        $errors++
    }
    
    if ($backendPackageJson.scripts.start) {
        Write-Host "[OK] Backend start script: $($backendPackageJson.scripts.start)" -ForegroundColor Green
    } else {
        Write-Host "[ERROR] No start script in backend/package.json" -ForegroundColor Red
        $errors++
    }
} else {
    Write-Host "[ERROR] Backend package.json not found" -ForegroundColor Red
    $errors++
}

if (Test-Path "backend\.env.example") {
    Write-Host "[OK] Backend .env.example exists" -ForegroundColor Green
} else {
    Write-Host "[WARN] Backend .env.example missing" -ForegroundColor Yellow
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
Write-Host "[CHECK] TypeScript Configuration..." -ForegroundColor Yellow
if (Test-Path "backend\tsconfig.json") {
    Write-Host "[OK] Backend tsconfig.json exists" -ForegroundColor Green
} else {
    Write-Host "[WARN] Backend tsconfig.json missing" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Check 6: Important files
Write-Host "[CHECK] Project Files..." -ForegroundColor Yellow
if (Test-Path "backend\src\server.ts") {
    Write-Host "[OK] Backend server.ts exists" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Backend server.ts not found" -ForegroundColor Red
    $errors++
}

if (Test-Path "src\main.tsx") {
    Write-Host "[OK] Frontend main.tsx exists" -ForegroundColor Green
} else {
    Write-Host "[ERROR] Frontend main.tsx not found" -ForegroundColor Red
    $errors++
}

if (Test-Path "vite.config.ts") {
    Write-Host "[OK] Vite config exists" -ForegroundColor Green
} else {
    Write-Host "[WARN] vite.config.ts missing" -ForegroundColor Yellow
    $warnings++
}

Write-Host ""

# Check 7: Sensitive files (should NOT be committed)
Write-Host "[CHECK] Sensitive Files..." -ForegroundColor Yellow
$sensitiveFiles = @(
    "backend\.env",
    ".env",
    "backend\credentials\ee-private-key.json"
)

$foundSensitive = $false
foreach ($file in $sensitiveFiles) {
    if (Test-Path $file) {
        $foundSensitive = $true
        Write-Host "[WARN] Found: $file (ensure it's in .gitignore)" -ForegroundColor Yellow
    }
}

if (-not $foundSensitive) {
    Write-Host "[OK] No sensitive files found in root" -ForegroundColor Green
}

Write-Host ""

# Summary
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Errors:   $errors" -ForegroundColor $(if ($errors -eq 0) { "Green" } else { "Red" })
Write-Host "Warnings: $warnings" -ForegroundColor $(if ($warnings -eq 0) { "Green" } else { "Yellow" })
Write-Host ""

if ($errors -eq 0) {
    Write-Host "SUCCESS: Your project is ready for deployment!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Run: .\prepare-deployment.ps1" -ForegroundColor White
    Write-Host "2. Follow: TERMINAL_COMMANDS.md" -ForegroundColor White
} else {
    Write-Host "ERROR: Please fix the errors above before deploying" -ForegroundColor Red
    exit 1
}
