# 📝 Exact Terminal Commands for Deployment

## Copy and paste these commands exactly as shown

---

## STEP 1: Git Repository Setup

Open PowerShell in your project root directory and run:

```powershell
# Navigate to project directory (replace with your actual path if different)
cd "c:\Users\ranim\Desktop\demo5_prf\demo4 prf\Demo 3 PRF\demo2_prf\demo prf\PRF Technology fe - Copy"

# Initialize Git repository
git init

# Add all files to staging
git add .

# Check what will be committed
git status

# Create initial commit
git commit -m "Initial commit: PRF Technology full-stack application ready for deployment"
```

---

## STEP 2: Push to GitHub

### First, create a GitHub repository:
1. Go to: https://github.com/new
2. Repository name: `prf-technology-app`
3. Description: "PRF Technology - Precision Farming Application"
4. Choose Public or Private
5. **DO NOT** check any of the initialization options (no README, .gitignore, or license)
6. Click "Create repository"

### Then run these commands (replace YOUR_USERNAME):

```powershell
# Add GitHub as remote origin (REPLACE YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/prf-technology-app.git

# Rename branch to main
git branch -M main

# Push to GitHub (you may need to login)
git push -u origin main
```

**If you get authentication errors**, you'll need a Personal Access Token:
1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name: "PRF Technology Deployment"
4. Expiration: 90 days
5. Select scope: `repo` (full control)
6. Click "Generate token"
7. Copy the token (you won't see it again!)
8. When git asks for password, paste the token instead

---

## STEP 3: MongoDB Atlas Setup

### Create Cluster (via Web Dashboard):
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up / Login
3. Create new project: "PRF Technology"
4. Click "Build a Database"
5. Choose: **M0 FREE** tier
6. Cloud Provider: AWS
7. Region: Choose closest to your users
8. Cluster Name: `prf-cluster` (or keep default)
9. Click "Create"

### Configure Database Access:
1. Click "Database Access" (left sidebar)
2. Click "Add New Database User"
3. Authentication Method: Password
4. Username: `prfadmin`
5. Password: Click "Autogenerate Secure Password" → **COPY AND SAVE THIS PASSWORD!**
6. Database User Privileges: "Atlas admin"
7. Click "Add User"

### Configure Network Access:
1. Click "Network Access" (left sidebar)
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere"
4. IP Address: `0.0.0.0/0` (should auto-fill)
5. Click "Confirm"

### Get Connection String:
1. Click "Database" (left sidebar)
2. Click "Connect" button on your cluster
3. Click "Drivers"
4. Copy the connection string (looks like):
```
mongodb+srv://prfadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### Format Connection String:
Replace `<password>` and add database name:
```
mongodb+srv://prfadmin:YOUR_ACTUAL_PASSWORD@cluster0.xxxxx.mongodb.net/prf_technology?retryWrites=true&w=majority
```

**SAVE THIS STRING!** You'll need it for Render.

---

## STEP 4: Backend Deployment to Render

### Via Render Dashboard:

1. Go to: https://dashboard.render.com/
2. Click "New +" → "Web Service"
3. Click "Connect GitHub" (authorize if needed)
4. Find and select your repository: `prf-technology-app`
5. Click "Connect"

### Configure Web Service:

**Basic Settings**:
- **Name**: `prf-technology-backend`
- **Region**: Oregon (US West) or closest
- **Branch**: `main`
- **Root Directory**: `backend`
- **Runtime**: `Node`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`

**Instance Type**:
- Select: `Free` (0.1 CPU, 512MB RAM)

**Environment Variables** (click "Add Environment Variable" for each):

```
NODE_ENV = production
PORT = 5000
MONGODB_URI = mongodb+srv://prfadmin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/prf_technology?retryWrites=true&w=majority
JWT_SECRET = prf_2026_secure_prod_k9mP2xL5nQ8wR4tY7uI0oA3sD6fG9hJ2kL5nM8p
JWT_EXPIRES_IN = 7d
FRONTEND_URL = https://your-app.vercel.app
```

**Important**:
- Replace `YOUR_PASSWORD` in MONGODB_URI with your actual MongoDB password
- For `JWT_SECRET`, generate a new random string at: https://passwordsgenerator.net/ (32+ characters)
- For `FRONTEND_URL`, use placeholder for now (we'll update after Vercel deployment)

6. Click "Create Web Service"
7. Wait 5-10 minutes for deployment
8. Copy your backend URL (e.g., `https://prf-technology-backend.onrender.com`)

### Test Backend:
```powershell
# Test health endpoint (replace with your URL)
curl https://prf-technology-backend.onrender.com/api/health
```

Expected response:
```json
{"success":true,"message":"PRF Technology Backend API is running"}
```

---

## STEP 5: Frontend Deployment to Vercel

### Via Vercel Dashboard (Recommended):

1. Go to: https://vercel.com/login
2. Sign up / Login with GitHub
3. Click "Add New" → "Project"
4. Find and import your repository: `prf-technology-app`
5. Click "Import"

### Configure Project:

**Build & Development Settings**:
- **Framework Preset**: Vite ✅ (auto-detected)
- **Root Directory**: `./` (leave as is)
- **Build Command**: `npm run build` ✅ (auto-detected)
- **Output Directory**: `dist` ✅ (auto-detected)
- **Install Command**: `npm install` ✅ (auto-detected)

**Environment Variables** (click "Add More"):

| Name | Value |
|------|-------|
| `VITE_API_BASE_URL` | `https://prf-technology-backend.onrender.com/api` |

*(Replace with your actual Render backend URL from Step 4)*

6. Click "Deploy"
7. Wait 2-5 minutes for deployment
8. Copy your frontend URL (e.g., `https://prf-technology-app.vercel.app`)

### Alternative: Via CLI

```powershell
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (run from project root)
vercel

# When prompted:
# - Set up and deploy? Y
# - Which scope? [Your account]
# - Link to existing project? N
# - What's your project's name? prf-technology-app
# - In which directory is your code located? ./
# - Want to modify settings? N

# Deploy to production
vercel --prod

# Set environment variable
vercel env add VITE_API_BASE_URL production
# Enter: https://prf-technology-backend.onrender.com/api

# Redeploy to apply env variable
vercel --prod
```

---

## STEP 6: Update Backend with Frontend URL

1. Go to Render dashboard: https://dashboard.render.com/
2. Click on your backend service: `prf-technology-backend`
3. Click "Environment" tab (left sidebar)
4. Find `FRONTEND_URL` variable
5. Update value to your Vercel URL: `https://prf-technology-app.vercel.app`
6. Click "Save Changes"
7. Render will automatically redeploy (wait ~2-3 minutes)

---

## STEP 7: Verification & Testing

### Test 1: Backend Health
```powershell
# Check backend is running (replace URL)
curl https://prf-technology-backend.onrender.com/api/health
```

### Test 2: Frontend Loads
1. Open browser: `https://prf-technology-app.vercel.app`
2. Should see login page
3. Check console (F12) - no errors

### Test 3: API Integration
1. Try to register a new user
2. Open DevTools → Network tab
3. Check API request URLs:
   - Should be: `https://prf-technology-backend.onrender.com/api/...`
   - NOT: `http://localhost:5000/api/...`

### Test 4: Database Connection
1. Go to Render → Your service → Logs tab
2. Should see: `✅ MongoDB connected successfully`
3. Complete user registration
4. Check MongoDB Atlas:
   - Database → Collections
   - Should see `users` collection with your new user

---

## STEP 8: Seed Database (Optional)

If you want to add test data:

### Option 1: Render Shell
1. Go to Render → Your service
2. Click "Shell" tab
3. Run:
```bash
npm run seed:compiled
```

### Option 2: Local Script with Production DB
```powershell
# Update backend/.env temporarily with production MONGODB_URI
cd backend
npm run seed
cd ..
```

---

## 🎉 Deployment Complete!

Your application is now live:
- **Frontend**: https://prf-technology-app.vercel.app
- **Backend**: https://prf-technology-backend.onrender.com
- **Database**: MongoDB Atlas

---

## 🔄 How to Deploy Updates

After making code changes:

```powershell
# Commit changes
git add .
git commit -m "Description of changes"

# Push to GitHub
git push origin main

# Vercel and Render will automatically detect and redeploy!
# No manual action needed ✨
```

---

## ⚠️ Important Security Notes

1. **Never commit** `.env` files to Git
2. **Change** the default `JWT_SECRET` to a strong random string
3. **Use strong passwords** for MongoDB
4. **Enable 2FA** on GitHub, Vercel, and Render accounts
5. **Regularly update** dependencies for security patches

---

## 📞 Get Help

If you encounter issues:
1. Check the logs:
   - **Render**: Dashboard → Service → Logs tab
   - **Vercel**: Dashboard → Project → Deployments → Function Logs
2. Review: [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
3. Check: [API_CONFIGURATION.md](./API_CONFIGURATION.md)

---

**Good luck! 🚀**
