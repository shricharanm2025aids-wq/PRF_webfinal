# 🚀 Quick Deployment Scripts
# Run these commands in sequence to deploy your application

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "PRF Technology - Deployment Script" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if git is initialized
if (-not (Test-Path ".git")) {
    Write-Host "❌ Git repository not initialized" -ForegroundColor Red
    Write-Host "Please run: git init" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Git repository detected" -ForegroundColor Green
Write-Host ""

# Check for .env file
Write-Host "📝 Checking environment configuration..." -ForegroundColor Yellow
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  No .env file found in root directory" -ForegroundColor Yellow
    Write-Host "📋 Creating .env from .env.example..." -ForegroundColor Yellow
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "✅ Created .env file" -ForegroundColor Green
        Write-Host "⚠️  Please update VITE_API_BASE_URL in .env with your Render backend URL" -ForegroundColor Yellow
    }
}

# Check backend .env
if (-not (Test-Path "backend\.env")) {
    Write-Host "⚠️  No backend\.env file found" -ForegroundColor Yellow
    Write-Host "📋 Creating backend\.env from backend\.env.example..." -ForegroundColor Yellow
    if (Test-Path "backend\.env.example") {
        Copy-Item "backend\.env.example" "backend\.env"
        Write-Host "✅ Created backend\.env file" -ForegroundColor Green
        Write-Host "⚠️  Please update MONGODB_URI and JWT_SECRET in backend\.env" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "📦 Checking dependencies..." -ForegroundColor Yellow

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📥 Installing frontend dependencies..." -ForegroundColor Yellow
    npm install
}

if (-not (Test-Path "backend\node_modules")) {
    Write-Host "📥 Installing backend dependencies..." -ForegroundColor Yellow
    Set-Location backend
    npm install
    Set-Location ..
}

Write-Host "✅ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Git status
Write-Host "📊 Git Status:" -ForegroundColor Cyan
git status --short

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1️⃣  Review the files to commit (shown above)" -ForegroundColor White
Write-Host "2️⃣  Add files to git: git add ." -ForegroundColor White
Write-Host "3️⃣  Commit changes: git commit -m 'Prepare for deployment'" -ForegroundColor White
Write-Host "4️⃣  Create GitHub repo and push:" -ForegroundColor White
Write-Host "    git remote add origin https://github.com/YOUR_USERNAME/prf-technology-app.git" -ForegroundColor Gray
Write-Host "    git branch -M main" -ForegroundColor Gray
Write-Host "    git push -u origin main" -ForegroundColor Gray
Write-Host ""
Write-Host "5️⃣  Follow DEPLOYMENT_GUIDE.md for cloud deployment" -ForegroundColor White
Write-Host ""
Write-Host "📚 Full guide: DEPLOYMENT_GUIDE.md" -ForegroundColor Cyan
