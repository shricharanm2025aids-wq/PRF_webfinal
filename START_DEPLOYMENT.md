# 🎯 DEPLOYMENT QUICK START

## Start Here! 👇

You now have everything you need to deploy your full-stack PRF Technology application to production.

---

## 📚 Documentation Files Created

I've created comprehensive guides for your deployment:

1. **[TERMINAL_COMMANDS.md](./TERMINAL_COMMANDS.md)** ⭐ START HERE
   - Exact copy-paste terminal commands
   - Step-by-step with no ambiguity
   - Covers Git, GitHub, MongoDB Atlas, Render, and Vercel

2. **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** 📖 FULL REFERENCE
   - Complete deployment walkthrough
   - Troubleshooting section
   - Environment variables explained
   - Post-deployment checklist

3. **[API_CONFIGURATION.md](./API_CONFIGURATION.md)** 🔧 LOCALHOST FIX
   - **How to replace localhost:3004 with production URL**
   - Environment variable configuration
   - Testing and verification steps

4. **[DEPLOY_README.md](./DEPLOY_README.md)** ⚡ QUICK REFERENCE
   - TL;DR version
   - Quick commands
   - Deployment checklist

---

## 🚀 Quick Start (3 Steps)

### Step 1: Check Your Setup
```powershell
.\check-deployment-simple.ps1
```

### Step 2: Prepare for Deployment
```powershell
.\prepare-deployment.ps1
```

### Step 3: Follow Terminal Commands
Open **[TERMINAL_COMMANDS.md](./TERMINAL_COMMANDS.md)** and follow each section

---

## 🎯 What You'll Deploy

### Architecture:
```
┌─────────────────┐
│   Users/Web     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌──────────────────┐
│ Frontend (Vercel)│─────►│ Backend (Render) │
│  - React + Vite  │      │  - Node + Express│
│  - Port 443      │      │  - Port 5000     │
└─────────────────┘      └────────┬─────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │ MongoDB Atlas   │
                         │  - Free M0 Tier │
                         └─────────────────┘
```

### URLs You'll Get:
- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-backend.onrender.com`
- **Database**: `mongodb+srv://...mongodb.net/prf_technology`

---

## 🔑 Key Configuration Points

### 1. Replace Localhost URLs

**Problem**: Your frontend currently uses `http://localhost:5000/api`

**Solution**: Already configured! Your [src/services/api.ts](src/services/api.ts#L3) uses environment variables:
```typescript
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000/api';
```

**What You Need to Do**:
- Set `VITE_API_BASE_URL` in Vercel to your Render backend URL
- Example: `https://your-backend.onrender.com/api`

### 2. Environment Variables

**Frontend (Vercel)**:
```env
VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

**Backend (Render)**:
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/prf_technology
JWT_SECRET=your_32plus_character_random_string
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend.vercel.app
```

### 3. Build Configuration

**Already Configured!** ✅

Your project is ready with:
- Frontend Build: `npm run build` → outputs to `dist/`
- Backend Build: `npm run build` → outputs to `dist/`
- Backend Start: `npm start` → runs compiled `dist/server.js`

---

## ⚡ Terminal Commands Summary

### Git & GitHub:
```powershell
git init
git add .
git commit -m "Initial commit: Ready for deployment"
git remote add origin https://github.com/YOUR_USERNAME/prf-technology-app.git
git branch -M main
git push -u origin main
```

### MongoDB Atlas:
1. Create account: https://www.mongodb.com/cloud/atlas
2. Create M0 FREE cluster
3. Add database user (save password!)
4. Allow network access from anywhere (0.0.0.0/0)
5. Get connection string

### Render (Backend):
1. New Web Service → Connect GitHub
2. Root Directory: `backend`
3. Build: `npm install && npm run build`
4. Start: `npm start`
5. Add environment variables
6. Deploy!

### Vercel (Frontend):
1. Import GitHub repository
2. Framework: Vite
3. Root Directory: `./`
4. Build: `npm run build`
5. Output: `dist`
6. Add `VITE_API_BASE_URL` environment variable
7. Deploy!

---

## ✅ Deployment Checklist

Use this to track your progress:

- [ ] Run `check-deployment-simple.ps1` (no errors)
- [ ] Git repository initialized
- [ ] Code pushed to GitHub
- [ ] MongoDB Atlas cluster created
- [ ] MongoDB connection string obtained
- [ ] Backend deployed to Render
- [ ] Backend URL obtained and tested (`/api/health`)
- [ ] Frontend deployed to Vercel
- [ ] Frontend URL obtained
- [ ] `VITE_API_BASE_URL` set in Vercel
- [ ] `FRONTEND_URL` updated in Render
- [ ] Full app tested (registration, login)
- [ ] No CORS errors in browser console
- [ ] Database writes working (check MongoDB Atlas)

---

## 🆘 Common Issues & Quick Fixes

### "CORS Error"
→ Update `FRONTEND_URL` in Render to match your Vercel URL

### "API calls going to localhost"
→ Set `VITE_API_BASE_URL` in Vercel and redeploy

### "Database connection failed"
→ Check `MONGODB_URI` in Render, verify MongoDB Atlas network access

### "Backend not responding"
→ Render free tier sleeps after 15min inactivity. First request takes 30-60s.

### "Build failed"
→ Check Render logs, ensure `backend/` directory specified as root

---

## 📞 Where to Get Help

1. **Check the logs**:
   - Render: Dashboard → Your Service → Logs
   - Vercel: Dashboard → Project → Deployments → View Function Logs

2. **Read the guides**:
   - [TERMINAL_COMMANDS.md](./TERMINAL_COMMANDS.md) - Exact commands
   - [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - Detailed walkthrough
   - [API_CONFIGURATION.md](./API_CONFIGURATION.md) - API setup

3. **Common issues**: Check the Troubleshooting section in DEPLOYMENT_GUIDE.md

---

## 🎉 After Deployment

Once deployed, you can:
- Share your app URL with users
- Auto-deploy updates by pushing to GitHub
- Monitor usage in platform dashboards
- Scale up when needed (paid tiers)

**Continuous Deployment**: 
Both Vercel and Render auto-deploy when you push to `main` branch!

```powershell
git add .
git commit -m "Update: feature description"
git push origin main
# ✨ Automatically deploys to both frontend and backend!
```

---

## 🔒 Security Reminders

- ✅ Never commit `.env` files
- ✅ Use strong, random `JWT_SECRET` (32+ characters)
- ✅ Keep MongoDB password secure
- ✅ Enable 2FA on all accounts
- ✅ Review .gitignore before first push

---

## 📊 Free Tier Limits

**Vercel (Frontend)**:
- ✅ Unlimited bandwidth
- ✅ Automatic SSL
- ✅ Global CDN
- ⚠️ 100GB bandwidth/month

**Render (Backend)**:
- ✅ 512MB RAM
- ✅ Automatic SSL
- ⚠️ Spins down after 15min inactivity
- ⚠️ 750 hours/month free

**MongoDB Atlas**:
- ✅ 512MB storage
- ✅ Shared CPU
- ✅ Automatic backups
- ⚠️ Limited to 500 connections

---

## 🎯 Next Steps

1. **Now**: Run `.\check-deployment-simple.ps1`
2. **Next**: Open [TERMINAL_COMMANDS.md](./TERMINAL_COMMANDS.md)
3. **Then**: Follow each section step-by-step
4. **Finally**: Test your live app!

---

**You've got this! 🚀**

The guides are comprehensive and include every command you need. Take it one step at a time, and you'll have a live app in about 30-60 minutes.

Good luck! 🎉
