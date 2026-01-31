# Quick Start Guide - Earth Engine Integration

## ✅ Problem Solved

The broken navigation and display issue between the dashboard and Earth Engine viewer has been resolved!

## 🎯 What Was Fixed

### Before
- ❌ `index.html` had a broken link to `gee.html`
- ❌ `gee.html` only showed external iframe (could fail)
- ❌ Dashboard showed "Coming soon" placeholder
- ❌ No integration between React app and GEE

### After
- ✅ Fully integrated GEE viewer component in React
- ✅ Real-time vegetation data (NDVI, NDWI, LST)
- ✅ Smart fallback system (3 tiers of reliability)
- ✅ Professional UI with loading states and error handling
- ✅ Embedded in dashboard + standalone viewer option

## 🚀 How to Use

### Option 1: View in Dashboard (Recommended)

1. Start the backend:
   ```powershell
   cd backend
   npm run dev
   ```

2. Start the frontend:
   ```powershell
   npm run dev
   ```

3. Open the app and navigate to Dashboard
4. Add a land parcel (if not already added)
5. See the **Active Land Overview** section
6. The GEE viewer is now embedded with real data!

### Option 2: Standalone Viewer

Open in browser: `http://localhost:5173/gee.html`

## 📊 Features Now Available

### In Dashboard
- **NDVI (Vegetation Health)**: 
  - Mean value with color-coded status
  - Excellent / Good / Fair / Poor indicators
  
- **NDWI (Water Content)**:
  - Moisture level indicators
  - High / Moderate / Low / Very Low status
  
- **LST (Surface Temperature)**:
  - Real-time land surface temperature in °C
  
- **Interactive Map**:
  - Click "Load Map" to view satellite imagery
  - Can open in new tab for full-screen experience

### In Standalone Viewer (gee.html)
- Full-screen map experience
- Multiple fallback options:
  1. External Earth Engine app
  2. Local backend API + Leaflet map
  3. Demo map with sample data
- Info panel with vegetation statistics
- Professional UI with status indicators

## 🔧 Configuration

### Backend API (if needed)

Edit in `src/components/GeeViewer.tsx`:
```typescript
const API_BASE_URL = 'http://localhost:5000/api/vegetation';
```

### External EE App (if needed)

Edit in `gee.html`:
```javascript
const EXTERNAL_URL = 'https://your-app.projects.earthengine.app/view/dashboard';
```

## 🧪 Testing

### Test 1: Dashboard Integration
1. Open `http://localhost:5173`
2. Login (use existing credentials or sign up)
3. Go to Dashboard
4. Should see vegetation statistics under "Active Land Overview"

### Test 2: API Connection
```powershell
# With backend running
curl -X POST http://localhost:5000/api/vegetation/ndvi `
  -H "Content-Type: application/json" `
  -d '{"geometry":{"type":"Polygon","coordinates":[[[77.2,28.6],[77.2,28.5],[77.3,28.5],[77.3,28.6],[77.2,28.6]]]}}'
```

### Test 3: Standalone Viewer
1. Open `http://localhost:5173/gee.html`
2. Should see map loading
3. Info panel should show vegetation data

## 📁 Files Changed

| File | Status | Description |
|------|--------|-------------|
| `src/components/GeeViewer.tsx` | ✨ NEW | React component for GEE integration |
| `src/components/Dashboard.tsx` | ✏️ MODIFIED | Now uses GeeViewer component |
| `gee.html` | ✏️ MODIFIED | Enhanced with fallbacks and better UI |
| `GEE_INTEGRATION_SOLUTION.md` | ✨ NEW | Detailed documentation |

## ❓ Troubleshooting

### "Failed to fetch vegetation data"
- Make sure backend is running: `cd backend && npm run dev`
- Check backend URL in `GeeViewer.tsx`
- Verify backend API endpoints are working

### gee.html shows blank page
- Check browser console for errors
- Verify external EE app URL is correct
- The viewer will automatically fall back to demo mode

### Dashboard shows "Load Data" button
- Click it to fetch vegetation data
- If error persists, check backend connection
- Component will show clear error messages

## 🎉 Success Indicators

You'll know it's working when you see:

1. ✅ Dashboard loads without errors
2. ✅ "Active Land Overview" shows satellite view section
3. ✅ NDVI, NDWI, and LST values are displayed
4. ✅ Color-coded health status badges appear
5. ✅ "Load Map" button works and shows imagery
6. ✅ `gee.html` loads with map viewer

## 📚 Additional Resources

- **Full Documentation**: See [GEE_INTEGRATION_SOLUTION.md](GEE_INTEGRATION_SOLUTION.md)
- **Backend Setup**: See [backend/SETUP_INSTRUCTIONS.md](backend/SETUP_INSTRUCTIONS.md)
- **GEE API Docs**: See [backend/VEGETATION_API_DOCS.md](backend/VEGETATION_API_DOCS.md)

---

**Need Help?** Check the detailed solution document for architecture details, API specifications, and advanced configuration options.
