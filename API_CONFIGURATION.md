# 🔧 API Configuration Fix - Replace Localhost with Production URL

## The Problem
Your frontend currently has `http://localhost:5000` hardcoded in the API configuration. When deployed, this needs to point to your production backend URL.

## The Solution

### Current Configuration (api.ts)
Your [src/services/api.ts](src/services/api.ts#L3) already has environment variable support:

```typescript
const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || 'http://localhost:5000/api';
```

**This is GOOD!** ✅ It means:
- In development: Uses `http://localhost:5000/api`
- In production: Uses `VITE_API_BASE_URL` from environment variables

---

## How to Configure for Production

### Option 1: Using Vercel Dashboard (Recommended)

1. **Deploy your backend to Render first** and get the URL (e.g., `https://prf-backend.onrender.com`)

2. **In Vercel Dashboard**:
   - Go to your project
   - Click "Settings" → "Environment Variables"
   - Add new variable:
     - **Name**: `VITE_API_BASE_URL`
     - **Value**: `https://prf-backend.onrender.com/api` (replace with your actual URL)
     - **Environment**: Production (and optionally Preview/Development)
   - Click "Save"

3. **Redeploy your frontend**:
   - Go to "Deployments" tab
   - Click "..." on latest deployment
   - Click "Redeploy"

### Option 2: Using .env File (For Local Testing)

Create or update `.env` in your project root:

```env
VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

**Note**: This file is gitignored, so you need to set the environment variable in Vercel separately.

---

## Verification Steps

### 1. Check Frontend is Using Environment Variable

After deployment, open your Vercel app and:
1. Open DevTools (F12)
2. Go to Console tab
3. Type: `console.log(import.meta.env.VITE_API_BASE_URL)`
4. Should show your production URL

### 2. Check API Calls

1. Open DevTools → Network tab
2. Try to login or register
3. Check the API request URL
4. Should be: `https://your-backend.onrender.com/api/auth/login` (not localhost!)

### 3. Test Full Flow

- ✅ Registration works
- ✅ Login works
- ✅ Dashboard loads
- ✅ No CORS errors in console

---

## Common Issues & Fixes

### Issue 1: API calls still going to localhost

**Cause**: Environment variable not set in Vercel

**Fix**:
1. Go to Vercel → Project Settings → Environment Variables
2. Add `VITE_API_BASE_URL` with your Render backend URL
3. Redeploy

### Issue 2: CORS Error

**Cause**: Backend doesn't allow your frontend URL

**Fix**:
1. Go to Render → Your backend service → Environment tab
2. Update `FRONTEND_URL` to your Vercel URL
3. Wait for automatic redeploy

### Issue 3: Mixed Content Error (http/https)

**Cause**: Frontend is https but calling http backend

**Fix**:
- Ensure your Render backend URL uses `https://` (not `http://`)
- Render provides free SSL, so always use https

---

## Build-Time vs Runtime

**Important**: Vite environment variables are embedded at **build time**, not runtime.

This means:
- ✅ `VITE_API_BASE_URL` is read when Vercel builds your app
- ❌ Changing the variable after deployment requires **redeploying**
- ✅ Different values for Preview/Production branches work automatically

---

## Testing Locally with Production API

Want to test your local frontend with the production backend?

1. Create `.env.local` (gitignored):
```env
VITE_API_BASE_URL=https://your-backend.onrender.com/api
```

2. Restart your dev server:
```powershell
npm run dev
```

3. Your local app will now call the production backend!

---

## Environment Variables Summary

### Frontend (Vercel)
| Variable | Value | Required |
|----------|-------|----------|
| `VITE_API_BASE_URL` | `https://your-backend.onrender.com/api` | ✅ Yes |

### Backend (Render)
| Variable | Value | Required |
|----------|-------|----------|
| `FRONTEND_URL` | `https://your-frontend.vercel.app` | ✅ Yes |
| `MONGODB_URI` | `mongodb+srv://...` | ✅ Yes |
| `JWT_SECRET` | Random 32+ char string | ✅ Yes |
| `JWT_EXPIRES_IN` | `7d` | ✅ Yes |
| `NODE_ENV` | `production` | ✅ Yes |
| `PORT` | `5000` | Optional |

---

## Quick Test Script

Run this in your browser console after deployment:

```javascript
// Check environment
console.log('API URL:', import.meta.env.VITE_API_BASE_URL);

// Test API health
fetch(import.meta.env.VITE_API_BASE_URL.replace('/api', '') + '/api/health')
  .then(r => r.json())
  .then(data => console.log('Backend Status:', data))
  .catch(err => console.error('Backend Error:', err));
```

Expected output:
```javascript
API URL: https://your-backend.onrender.com/api
Backend Status: { success: true, message: "PRF Technology Backend API is running" }
```

---

## 🎯 Action Items

1. **Before deploying frontend**:
   - [ ] Deploy backend to Render
   - [ ] Get backend URL (e.g., `https://prf-backend.onrender.com`)
   - [ ] Test backend: `https://prf-backend.onrender.com/api/health`

2. **When deploying frontend to Vercel**:
   - [ ] Add `VITE_API_BASE_URL` environment variable
   - [ ] Use full backend URL with `/api` suffix
   - [ ] Deploy and test

3. **After frontend is deployed**:
   - [ ] Get frontend URL (e.g., `https://prf-app.vercel.app`)
   - [ ] Update `FRONTEND_URL` in Render backend
   - [ ] Test full authentication flow

---

**That's it!** Your app will now use the production backend URL instead of localhost. 🎉
