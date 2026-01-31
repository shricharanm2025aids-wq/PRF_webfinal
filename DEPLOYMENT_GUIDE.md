# 🚀 Complete Deployment Guide - PRF Technology Application

## Overview
This guide will walk you through deploying your full-stack application:
- **Frontend**: Vite + React + TypeScript → Vercel (Free Tier)
- **Backend**: Node.js + Express + MongoDB → Render (Free Tier)
- **Database**: MongoDB Atlas (Free Tier)

---

## 📋 Prerequisites Checklist
- [ ] Git installed on your system
- [ ] GitHub account created
- [ ] Vercel account (sign up at https://vercel.com)
- [ ] Render account (sign up at https://render.com)
- [ ] MongoDB Atlas account (sign up at https://www.mongodb.com/cloud/atlas)

---

## PART 1: Git & GitHub Setup

### Step 1: Initialize Git Repository

Open PowerShell in your project root directory (`PRF Technology fe - Copy`) and run:

```powershell
# Initialize git repository
git init

# Add all files to staging
git add .

# Create initial commit
git commit -m "Initial commit: PRF Technology full-stack application"
```

### Step 2: Create GitHub Repository & Push Code

```powershell
# Go to https://github.com/new and create a new repository
# Name: prf-technology-app
# Make it Private or Public
# DO NOT initialize with README, .gitignore, or license

# Link your local repo to GitHub (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/prf-technology-app.git

# Rename branch to main (if needed)
git branch -M main

# Push code to GitHub
git push -u origin main
```

**Important**: If you get authentication errors, you'll need to:
1. Create a Personal Access Token at https://github.com/settings/tokens
2. Use the token as your password when pushing

---

## PART 2: Database Setup (MongoDB Atlas)

### Step 1: Create Free MongoDB Cluster

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up/Login and create a new project
3. Click "Build a Database" → Choose "M0 FREE" tier
4. Select a cloud provider (AWS recommended) and region closest to you
5. Click "Create Cluster" (takes 3-5 minutes)

### Step 2: Configure Database Access

1. **Database User**:
   - Click "Database Access" in left sidebar
   - Click "Add New Database User"
   - Username: `prfadmin`
   - Password: Generate a secure password (SAVE THIS!)
   - Database User Privileges: "Atlas Admin"
   - Click "Add User"

2. **Network Access**:
   - Click "Network Access" in left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

### Step 3: Get Connection String

1. Click "Database" in left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string (looks like):
   ```
   mongodb+srv://prfadmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual database password
6. Add the database name before the `?`: `...mongodb.net/prf_technology?retryWrites...`

**Final Connection String Example**:
```
mongodb+srv://prfadmin:YourPassword123@cluster0.xxxxx.mongodb.net/prf_technology?retryWrites=true&w=majority
```

---

## PART 3: Backend Deployment (Render)

### Step 1: Prepare Backend for Deployment

Your backend is already configured correctly with:
- ✅ Build script: `npm run build`
- ✅ Start script: `npm start`
- ✅ Environment variable support

### Step 2: Deploy to Render

1. Go to https://render.com/dashboard
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure the service:

**Basic Settings**:
- **Name**: `prf-technology-backend`
- **Region**: Oregon (US West) or closest to you
- **Branch**: `main`
- **Root Directory**: `backend`
- **Runtime**: `Node`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Instance Type**: `Free`

**Environment Variables** (Click "Advanced" → "Add Environment Variable"):

Add these variables one by one:

| Key | Value | Notes |
|-----|-------|-------|
| `NODE_ENV` | `production` | |
| `PORT` | `5000` | Render auto-assigns but this is fallback |
| `MONGODB_URI` | `mongodb+srv://prfadmin:YourPassword...` | Use your Atlas connection string from Part 2 |
| `JWT_SECRET` | `prf_prod_2026_your_super_secure_random_string_here` | **Change this to a new random 32+ char string!** |
| `JWT_EXPIRES_IN` | `7d` | |
| `FRONTEND_URL` | `https://your-app.vercel.app` | We'll update this after frontend deployment |

**Important**: 
- For `JWT_SECRET`, generate a strong random string. Example: `k9mP2xL5nQ8wR4tY7uI0oA3sD6fG9hJ2kL5nM8p`
- For `MONGODB_URI`, use the full connection string from MongoDB Atlas (Part 2, Step 3)

5. Click "Create Web Service"

### Step 3: Wait for Deployment & Get Backend URL

- Render will build and deploy your backend (takes 5-10 minutes first time)
- Once deployed, you'll see a URL like: `https://prf-technology-backend.onrender.com`
- **SAVE THIS URL** - you'll need it for frontend configuration
- Test it by visiting: `https://prf-technology-backend.onrender.com/api/health`

**Note**: Render free tier spins down after 15 min of inactivity. First request after idle will take 30-60 seconds.

---

## PART 4: Frontend Deployment (Vercel)

### Step 1: Add Environment Variable File

Your frontend needs to know the backend URL. Vercel will automatically use the `.env` file for build-time variables.

Create `.env` in your project root (already done if you have `.env` file):
```env
VITE_API_BASE_URL=https://prf-technology-backend.onrender.com/api
```

### Step 2: Deploy to Vercel

**Option A: Via Vercel Dashboard (Recommended)**

1. Go to https://vercel.com/dashboard
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure the project:

**Project Settings**:
- **Framework Preset**: Vite
- **Root Directory**: `./ ` (leave as root, NOT backend folder)
- **Build Command**: `npm run build` (Vercel auto-detects from package.json)
- **Output Directory**: `dist` (Vercel auto-detects for Vite)
- **Install Command**: `npm install`

**Environment Variables**:
Click "Environment Variables" and add:

| Key | Value |
|-----|-------|
| `VITE_API_BASE_URL` | `https://prf-technology-backend.onrender.com/api` |

*(Replace with your actual Render backend URL from Part 3)*

5. Click "Deploy"
6. Wait 2-5 minutes for deployment
7. You'll get a URL like: `https://prf-technology-app.vercel.app`

**Option B: Via Vercel CLI**

```powershell
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (run from project root)
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? prf-technology-app
# - Which directory is your code? ./
# - Want to modify settings? Yes
# - Build Command? npm run build
# - Output Directory? dist
# - Development Command? npm run dev

# Deploy to production
vercel --prod
```

### Step 3: Update Backend CORS

Now that you have your frontend URL, update the backend's `FRONTEND_URL` environment variable:

1. Go to Render dashboard → Your backend service
2. Click "Environment" tab
3. Find `FRONTEND_URL` variable and update it to: `https://prf-technology-app.vercel.app`
4. Click "Save Changes"
5. Render will automatically redeploy the backend

---

## PART 5: Seed Database (Optional)

If you want to populate your production database with initial data:

```powershell
# Temporarily update backend/.env with production MongoDB URI
# Then run:
cd backend
npm run seed

# Or seed remotely via Render Shell:
# Go to Render dashboard → Your service → Shell tab
# Run: npm run seed:compiled
```

---

## PART 6: Testing Your Deployed Application

### Test Checklist:

1. **Backend Health Check**:
   - Visit: `https://prf-technology-backend.onrender.com/api/health`
   - Should return: `{"success": true, "message": "PRF Technology Backend API is running"}`

2. **Frontend**:
   - Visit: `https://prf-technology-app.vercel.app`
   - App should load without errors
   - Open browser DevTools (F12) → Network tab

3. **API Integration**:
   - Try to register a new user
   - Check Network tab - API calls should go to `https://prf-technology-backend.onrender.com`
   - No CORS errors should appear

4. **Database Connection**:
   - After registering, check Render logs:
     - Go to Render dashboard → Your service → Logs tab
     - Should see: "✅ MongoDB connected successfully"

---

## 🔧 Troubleshooting Common Issues

### Issue: "CORS Error" in Browser Console

**Solution**:
1. Verify `FRONTEND_URL` in Render matches your Vercel URL exactly
2. Check Render logs for CORS messages
3. Ensure backend CORS middleware allows your frontend origin

### Issue: "Failed to fetch" or Network Errors

**Solution**:
1. Check if backend is sleeping (Render free tier)
2. Wait 30-60 seconds and retry
3. Verify `VITE_API_BASE_URL` in Vercel matches your Render URL
4. Check Vercel logs: Settings → Functions → Logs

### Issue: "Database Connection Failed"

**Solution**:
1. Verify `MONGODB_URI` in Render is correct
2. Check MongoDB Atlas:
   - Network Access allows 0.0.0.0/0
   - Database user has correct permissions
   - Password doesn't contain special characters that need URL encoding
3. Check Render logs for specific error messages

### Issue: Frontend Shows But API Calls Fail

**Solution**:
1. Open DevTools → Console
2. Check the exact error message
3. Verify API URLs are pointing to production (not localhost)
4. Check if requests are hitting the correct endpoints

### Issue: Backend Deploys But Crashes

**Solution**:
1. Check Render logs for error messages
2. Common issues:
   - Missing environment variables
   - TypeScript compilation errors
   - Missing dependencies in package.json

---

## 📝 Environment Variables Summary

### Frontend (.env in Vercel)
```env
VITE_API_BASE_URL=https://YOUR-BACKEND.onrender.com/api
```

### Backend (Environment Variables in Render)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/prf_technology?retryWrites=true&w=majority
JWT_SECRET=your_super_secure_random_string_change_this_32plus_chars
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://YOUR-FRONTEND.vercel.app
```

---

## 🎯 Post-Deployment Checklist

- [ ] Backend deployed and accessible at Render URL
- [ ] Frontend deployed and accessible at Vercel URL
- [ ] MongoDB Atlas cluster created and accessible
- [ ] Backend logs show successful database connection
- [ ] Frontend can make API calls to backend (no CORS errors)
- [ ] User registration/login works
- [ ] Data persists in MongoDB Atlas
- [ ] Updated README.md with live URLs
- [ ] GitHub repository is up to date

---

## 📚 Additional Resources

- **Vercel Docs**: https://vercel.com/docs
- **Render Docs**: https://render.com/docs
- **MongoDB Atlas Docs**: https://www.mongodb.com/docs/atlas/
- **Vite Environment Variables**: https://vitejs.dev/guide/env-and-mode.html

---

## 🔄 Continuous Deployment

Both Vercel and Render support automatic deployments:

- **Vercel**: Automatically deploys when you push to `main` branch
- **Render**: Automatically deploys when you push to `main` branch

To deploy updates:
```powershell
git add .
git commit -m "Update: description of changes"
git push origin main
```

Both services will detect the push and redeploy automatically!

---

## 🎉 Congratulations!

Your PRF Technology application is now live and accessible worldwide!

**Share Your App**:
- Frontend: `https://your-app.vercel.app`
- Backend API: `https://your-backend.onrender.com/api`

Remember to:
1. Monitor Render logs for errors
2. Check MongoDB Atlas for database usage
3. Keep your JWT_SECRET secure
4. Regularly update dependencies
