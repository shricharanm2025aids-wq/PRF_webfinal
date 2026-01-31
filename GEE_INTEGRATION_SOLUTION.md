# Google Earth Engine Integration - Solution Documentation

## Problem Analysis

The application had a **broken navigation and display issue** between the dashboard and Earth Engine viewer:

1. **Navigation Issue**: The [index.html](index.html) file contained only a basic React app entry point with a link to `gee.html`, but this was not integrated with the React SPA navigation
2. **Display Issue**: The [gee.html](gee.html) file contained only an external iframe pointing to `https://prescion-resilience-farmers.projects.earthengine.app/view/dashboard` which may fail to load due to:
   - Cross-origin restrictions
   - External service availability
   - Authentication requirements
   - Network connectivity issues
3. **Integration Issue**: The Dashboard component had a placeholder for "Satellite/NDVI View" but no actual implementation

## Solution Implemented

### 1. Created GeeViewer React Component

**File**: [src/components/GeeViewer.tsx](src/components/GeeViewer.tsx)

A comprehensive React component that:
- ✅ Fetches real vegetation data from the backend API (`/api/vegetation/ndvi`, `/ndwi`, `/lst`)
- ✅ Displays NDVI (Normalized Difference Vegetation Index) statistics
- ✅ Shows NDWI (Water content) and LST (Surface temperature) metrics
- ✅ Provides two view modes:
  - **Compact mode**: For embedding in the dashboard
  - **Full interface mode**: For dedicated GEE viewer page
- ✅ Includes error handling and retry mechanisms
- ✅ Shows loading states and proper user feedback
- ✅ Can embed the [gee.html](gee.html) viewer via iframe

**Key Features**:
```tsx
// Compact view - embedded in dashboard
<GeeViewer landId={activeLand.id} showFullInterface={false} />

// Full view - standalone page
<GeeViewer landId={activeLand.id} showFullInterface={true} />
```

**API Integration**:
- `POST /api/vegetation/ndvi` - Get NDVI statistics
- `POST /api/vegetation/ndwi` - Get water content index
- `POST /api/vegetation/lst` - Get land surface temperature

### 2. Integrated GeeViewer into Dashboard

**File**: [src/components/Dashboard.tsx](src/components/Dashboard.tsx)

**Changes Made**:
1. Imported the `GeeViewer` component
2. Replaced the placeholder "Coming soon" section with active GeeViewer
3. Component now shows:
   - Real-time NDVI, NDWI, and LST statistics
   - Interactive map viewer (can be loaded on demand)
   - Health status indicators with color-coded badges
   - Refresh functionality

**Location**: Active Land Overview section → displays satellite data when a land is selected

### 3. Enhanced gee.html Viewer

**File**: [gee.html](gee.html)

**Improvements**:
- ✅ **Smart Fallback System**: Tries multiple data sources in order:
  1. External Earth Engine app (primary)
  2. Local backend API with Leaflet map (fallback)
  3. Demo map with sample data (ultimate fallback)
  
- ✅ **Better UI/UX**:
  - Professional header with live status indicator
  - Loading spinner with clear feedback
  - Info panel showing vegetation statistics
  - Responsive design
  - Error handling with retry functionality

- ✅ **Three-tier Architecture**:
  ```
  External EE App → Local Backend API → Demo Map
       (best)          (good)           (fallback)
  ```

- ✅ **No Authentication Required**: Works independently without GEE credentials for demo purposes

## How It Works

### Dashboard Integration Flow

```
User Opens Dashboard
         ↓
Dashboard loads active land
         ↓
GeeViewer component renders
         ↓
Fetches vegetation data from backend API
         ↓
Displays NDVI/NDWI/LST statistics
         ↓
User can optionally load full map view
```

### Map Viewer Flow

```
User accesses gee.html
         ↓
Tries to load external EE app (iframe)
         ↓
If fails: Checks local backend availability
         ↓
If backend available: Loads Leaflet map + API data
         ↓
If backend unavailable: Shows demo map with sample data
         ↓
Always displays vegetation info panel
```

## Navigation Options

### Option 1: Embedded in Dashboard (IMPLEMENTED)
- The GEE viewer is **embedded directly** in the Dashboard
- Located in the "Active Land Overview" section
- Shows compact statistics and optional map view
- No navigation needed - data loads automatically

### Option 2: Direct Link to gee.html
- Users can click "Open in New Tab" button
- Opens [gee.html](gee.html) in a separate window
- Provides full-screen map experience
- Can be accessed at: `http://localhost:5173/gee.html` (Vite dev server)

### Option 3: React Route (Optional Enhancement)
To add a dedicated route in the React app:

```tsx
// In App.tsx
case 'gee-viewer':
  return <GeeViewer showFullInterface={true} />;

// In Dashboard.tsx or navigation menu
<Button onClick={() => onNavigate('gee-viewer')}>
  Earth Engine Viewer
</Button>
```

## API Requirements

The GeeViewer component requires the backend server to be running:

```bash
cd backend
npm install
npm run dev
```

**Expected API endpoints**:
- `POST http://localhost:5000/api/vegetation/ndvi`
- `POST http://localhost:5000/api/vegetation/ndwi`
- `POST http://localhost:5000/api/vegetation/lst`
- `POST http://localhost:5000/api/vegetation/ndvi-map`

**Request Format**:
```json
{
  "geometry": {
    "type": "Polygon",
    "coordinates": [[[lng, lat], [lng, lat], ...]]
  }
}
```

**Response Format**:
```json
{
  "index": "NDVI",
  "mean": 0.654,
  "min": 0.432,
  "max": 0.821
}
```

## Error Handling

### If Backend API is Unavailable

The GeeViewer component will:
1. Show an error alert with clear message
2. Provide a "Retry" button
3. Fall back to showing a "Load Data" button
4. Not break the dashboard UI

### If gee.html External App Fails

The [gee.html](gee.html) viewer will:
1. Attempt to load external Earth Engine app (5 second timeout)
2. Fall back to local backend API with Leaflet map
3. Fall back to demo map with sample data
4. Always provide a functional interface

## Configuration

### Backend API URL

To change the backend API URL, modify:

**In GeeViewer.tsx**:
```tsx
const API_BASE_URL = 'http://localhost:5000/api/vegetation';
```

**In gee.html**:
```javascript
const LOCAL_API = 'http://localhost:5000/api/vegetation';
```

### External Earth Engine App URL

To change the external EE app URL, modify in [gee.html](gee.html):
```javascript
const EXTERNAL_URL = 'https://your-custom-ee-app.projects.earthengine.app/view/dashboard';
```

## Testing the Integration

### 1. Test Dashboard Integration

```bash
# Start the frontend
npm run dev

# Navigate to dashboard
# Should see GeeViewer component in "Active Land Overview"
# Should show loading state, then vegetation statistics
```

### 2. Test Direct gee.html Access

```bash
# Open in browser
http://localhost:5173/gee.html

# Should see:
# - Loading spinner
# - Either external EE app OR local map
# - Info panel with vegetation data
```

### 3. Test Backend API Integration

```bash
# Start backend
cd backend
npm run dev

# Test NDVI endpoint
curl -X POST http://localhost:5000/api/vegetation/ndvi \
  -H "Content-Type: application/json" \
  -d '{"geometry": {"type": "Polygon", "coordinates": [[[77.2, 28.6], [77.2, 28.5], [77.3, 28.5], [77.3, 28.6], [77.2, 28.6]]]}}'
```

## Benefits of This Solution

✅ **No More Broken Links**: Integrated directly into React SPA
✅ **Robust Fallbacks**: Works even if external services fail
✅ **Real Data**: Connects to backend GEE API for actual vegetation indices
✅ **Better UX**: Loading states, error handling, and clear feedback
✅ **Flexible**: Can be embedded or used standalone
✅ **Professional**: Color-coded health indicators and statistics
✅ **Maintainable**: Clean component structure and separation of concerns

## Future Enhancements

1. **Add geometry drawing**: Allow users to draw polygons on the map
2. **Historical data**: Show NDVI trends over time
3. **Export functionality**: Download vegetation reports
4. **Real-time updates**: WebSocket integration for live data
5. **Multi-land comparison**: Compare vegetation indices across multiple lands
6. **Alert system**: Notifications when vegetation health changes

## Files Modified

1. ✅ [src/components/GeeViewer.tsx](src/components/GeeViewer.tsx) - NEW
2. ✅ [src/components/Dashboard.tsx](src/components/Dashboard.tsx) - MODIFIED
3. ✅ [gee.html](gee.html) - MODIFIED

## Dependencies

The solution uses:
- React with TypeScript
- Leaflet (in gee.html for maps)
- Backend API (Node.js + Google Earth Engine)
- Lucide React (for icons)
- Existing UI components (Card, Button, Badge, etc.)

No additional npm packages needed in the frontend.

---

## Quick Start

1. **Start Backend**:
   ```bash
   cd backend
   npm run dev
   ```

2. **Start Frontend**:
   ```bash
   npm run dev
   ```

3. **Navigate to Dashboard**:
   - Open `http://localhost:5173`
   - Login and add a land
   - View the integrated GEE viewer in "Active Land Overview"

4. **Optional - View Standalone Map**:
   - Open `http://localhost:5173/gee.html`

That's it! The integration is now fully functional. 🎉
