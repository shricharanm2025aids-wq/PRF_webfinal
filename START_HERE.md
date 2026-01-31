# 🎯 FINAL SETUP STEPS - YOU ARE ALMOST DONE!

## ✅ What's Already Complete

1. ✅ Backend dependencies installed (311 packages)
2. ✅ Frontend dependencies installed  
3. ✅ All code implemented (NDVI, NDWI, LST, Map visualization)
4. ✅ Credentials directory created: `backend/credentials/`
5. ✅ Configuration files ready

---

## ⏳ What YOU Need to Do (ONE STEP!)

### 🔑 Get Your Google Earth Engine Service Account Key

**Time Required**: 10-15 minutes  
**One-Time Setup**: You only do this once!

---

## STEP-BY-STEP INSTRUCTIONS

### 1️⃣ Open Google Cloud Console
🔗 **Click here**: https://console.cloud.google.com

### 2️⃣ Create a New Project
- Click "**Select a project**" (top of page)
- Click "**NEW PROJECT**" button
- **Project name**: `prf-technology-earth-engine`
- Click "**CREATE**"
- Wait ~10 seconds for project creation

### 3️⃣ Enable Earth Engine API
- In the search bar at top, type: **Earth Engine API**
- Click on "**Earth Engine API**" in results
- Click the blue "**ENABLE**" button
- Wait ~30 seconds

### 4️⃣ Create Service Account
- Click ☰ menu (top left)
- Go to: **IAM & Admin** → **Service Accounts**
- Click "**+ CREATE SERVICE ACCOUNT**" (top of page)

**Fill in the form**:
- **Service account name**: `earth-engine-service`
- **Service account ID**: (auto-fills, leave it)
- **Description**: `Service account for Earth Engine vegetation analysis`
- Click "**CREATE AND CONTINUE**"

**Grant permissions**:
- Click the "**Select a role**" dropdown
- Type: `earth engine`
- Select: "**Earth Engine Resource Admin**"
- Click "**CONTINUE**"
- Click "**DONE**"

### 5️⃣ Download JSON Key File
- You'll see your service account in the list
- Click on **earth-engine-service@...** (the email address)
- Click the "**KEYS**" tab
- Click "**ADD KEY**" → "**Create new key**"
- Select "**JSON**" format
- Click "**CREATE**"
- **File downloads to your Downloads folder** 📥

### 6️⃣ Place the Key File (CRITICAL!)

**The downloaded file has a name like**:
`prf-technology-earth-engine-abc123def456.json`

**You need to**:

#### Option A: PowerShell Command (Easiest)
```powershell
# Replace the filename with your actual downloaded file name
Move-Item "$env:USERPROFILE\Downloads\prf-technology-earth-engine-*.json" "c:\Users\ranim\Desktop\demo prf\PRF Technology fe - Copy\backend\credentials\ee-private-key.json"
```

#### Option B: Manual (If command doesn't work)
1. Open your **Downloads** folder
2. Find the file (starts with `prf-technology-earth-engine`)
3. **Right-click** → **Rename** → Name it: `ee-private-key.json`
4. **Cut** the file (Ctrl+X)
5. Navigate to: `C:\Users\ranim\Desktop\demo prf\PRF Technology fe - Copy\backend\credentials\`
6. **Paste** the file (Ctrl+V)

### 7️⃣ Verify File is in Place
```powershell
Test-Path "c:\Users\ranim\Desktop\demo prf\PRF Technology fe - Copy\backend\credentials\ee-private-key.json"
```
**Should return**: `True`

---

## 🚀 START THE SERVER

Once the file is in place:

### Terminal 1: Backend
```bash
cd "c:\Users\ranim\Desktop\demo prf\PRF Technology fe - Copy\backend"
npm run dev
```

**You should see**:
```
🌍 Initializing Google Earth Engine...
✓ Earth Engine initialized successfully

╔════════════════════════════════════════════════╗
║   🌱 PRF Technology Backend Server            ║
║   ✅ Server running on port 5000              ║
║   🛰️  Earth Engine: READY                      ║
╚════════════════════════════════════════════════╝
```

### Terminal 2: Frontend (Optional)
```bash
cd "c:\Users\ranim\Desktop\demo prf\PRF Technology fe - Copy"
npm run dev
```

---

## ✅ TEST YOUR SETUP

### Quick Test
Open PowerShell and run:

```powershell
# Test 1: Health check
Invoke-RestMethod -Uri "http://localhost:5000/api/health"

# Test 2: NDVI calculation
$geometry = @{
    type = "Polygon"
    coordinates = @(@(
        @(-122.4, 37.8),
        @(-122.4, 37.7),
        @(-122.3, 37.7),
        @(-122.3, 37.8),
        @(-122.4, 37.8)
    ))
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Uri "http://localhost:5000/api/vegetation/ndvi" `
    -Method POST `
    -ContentType "application/json" `
    -Body (@{ geometry = $geometry | ConvertFrom-Json } | ConvertTo-Json -Depth 5)
```

**Expected Response**:
```json
{
  "index": "NDVI",
  "mean": 0.65,
  "min": 0.12,
  "max": 0.89
}
```

### Full Test Suite
```bash
cd backend
node test-gee-api.js
```

---

## 🆘 TROUBLESHOOTING

### ❌ "Cannot find module ee-private-key.json"
**Fix**: 
- Make sure file is exactly named: `ee-private-key.json` (no extra `.json`)
- Check location: `backend\credentials\ee-private-key.json`

### ❌ "Authentication failed"
**Fix**:
- Open the JSON file in Notepad - does it look valid?
- Re-download the key from Google Cloud Console
- Make sure "Earth Engine API" is enabled

### ❌ "Earth Engine not initialized"
**Fix**:
- Check service account has "Earth Engine Resource Admin" role
- Wait 5-10 minutes for Google permissions to propagate
- Restart the server after waiting

### ❌ "ECONNREFUSED" or connection errors
**Fix**:
- Make sure backend server is running on port 5000
- Check if another app is using port 5000

---

## 📁 FILE LOCATIONS SUMMARY

```
Your Project/
├── backend/
│   ├── credentials/
│   │   └── ee-private-key.json       ← PUT YOUR KEY HERE!
│   ├── services/
│   │   └── gee.js                    ✅ Ready
│   ├── controllers/
│   │   └── vegetation.controller.js  ✅ Ready
│   ├── routes/
│   │   └── vegetation.routes.js      ✅ Ready
│   └── package.json                  ✅ Dependencies installed
├── SETUP_COMPLETE.md                 📖 This file
├── QUICKSTART.md                     📖 Quick reference
└── README.md                         📖 Main docs
```

---

## 🎉 SUCCESS CHECKLIST

- [ ] Google Cloud project created
- [ ] Earth Engine API enabled
- [ ] Service account created with "Earth Engine Resource Admin" role
- [ ] JSON key downloaded
- [ ] Key renamed to `ee-private-key.json`
- [ ] Key placed in `backend/credentials/`
- [ ] Backend server starts successfully
- [ ] "Earth Engine: READY" message appears
- [ ] Test API responds with vegetation data

---

## 🆕 API ENDPOINTS READY TO USE

Once server is running:

| Endpoint | Purpose | Response |
|----------|---------|----------|
| `POST /api/vegetation/ndvi` | NDVI statistics | `{ mean, min, max }` |
| `POST /api/vegetation/ndvi-map` | NDVI map tiles | `{ mapId, tileUrl }` |
| `POST /api/vegetation/ndwi` | NDWI statistics | `{ mean, min, max }` |
| `POST /api/vegetation/lst` | Temperature data | `{ mean, min, max }` |

---

## 📚 Documentation

- **Setup Guide**: [backend/SETUP_INSTRUCTIONS.md](backend/SETUP_INSTRUCTIONS.md)
- **API Docs**: [backend/VEGETATION_API_DOCS.md](backend/VEGETATION_API_DOCS.md)
- **Frontend Example**: [FRONTEND_EXAMPLE.tsx](FRONTEND_EXAMPLE.tsx)
- **Quick Start**: [QUICKSTART.md](QUICKSTART.md)

---

## 🎯 CURRENT STATUS

✅ Code: READY  
✅ Dependencies: INSTALLED  
✅ Configuration: COMPLETE  
⏳ Credentials: **WAITING FOR YOU**  
⏳ Server: **READY TO START**

**You are literally ONE step away from having a fully functional Google Earth Engine system!**

Just get the credentials, place the file, and run `npm run dev` 🚀

---

**Need Help?** Check:
1. [backend/credentials/README.md](backend/credentials/README.md)
2. [backend/SETUP_INSTRUCTIONS.md](backend/SETUP_INSTRUCTIONS.md)
3. Google Earth Engine docs: https://developers.google.com/earth-engine
