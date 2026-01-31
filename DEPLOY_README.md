# 🚀 PRF Technology - Quick Start Deployment

## Ready to Deploy? Start Here! 👇

### Step 1: Run Pre-Deployment Check
```powershell
.\check-deployment.ps1
```
This will verify your project is ready for deployment.

### Step 2: Prepare Your Project
```powershell
.\prepare-deployment.ps1
```
This will set up Git and environment files.

### Step 3: Follow Full Guide
Open and follow: **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)**

---

## Quick Commands Reference

### Git Setup (Run these in order)
```powershell
# 1. Initialize Git (if not already done)
git init

# 2. Add all files
git add .

# 3. Create first commit
git commit -m "Initial commit: PRF Technology application"

# 4. Add GitHub remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/prf-technology-app.git

# 5. Push to GitHub
git branch -M main
git push -u origin main
```

### Environment Variables You'll Need

#### For Frontend (Vercel)
```env
VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

#### For Backend (Render)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/prf_technology
JWT_SECRET=your_secure_random_32plus_character_string
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend.vercel.app
```

---

## Deployment Platforms

1. **MongoDB**: https://www.mongodb.com/cloud/atlas (Free M0 Cluster)
2. **Backend**: https://render.com (Free Web Service)
3. **Frontend**: https://vercel.com (Free Hobby Plan)

---

## ⚠️ Important Notes

### Before Deploying:
- ✅ Create MongoDB Atlas account and cluster
- ✅ Get MongoDB connection string
- ✅ Generate a strong JWT_SECRET (32+ random characters)
- ✅ Push code to GitHub repository

### After Deploying Backend:
- ✅ Copy the Render URL
- ✅ Update `VITE_API_BASE_URL` in Vercel
- ✅ Test the API: `https://your-backend.onrender.com/api/health`

### After Deploying Frontend:
- ✅ Copy the Vercel URL
- ✅ Update `FRONTEND_URL` in Render backend
- ✅ Test the full app

---

## 📞 Need Help?

Check [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for:
- Detailed step-by-step instructions
- Build command configurations
- Troubleshooting common issues
- Environment variable explanations

---

## 🎯 Deployment Checklist

- [ ] MongoDB Atlas cluster created
- [ ] MongoDB connection string obtained
- [ ] Code pushed to GitHub
- [ ] Backend deployed to Render
- [ ] Backend URL obtained and tested
- [ ] Frontend environment variable updated with backend URL
- [ ] Frontend deployed to Vercel
- [ ] Frontend URL obtained
- [ ] Backend FRONTEND_URL updated with frontend URL
- [ ] Full app tested (registration, login, API calls)

---

**Good luck with your deployment! 🚀**
