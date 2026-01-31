# Google Earth Engine Vegetation Analysis System

## Production-Ready GEE Integration for PRF Technology

This system provides backend APIs for calculating and visualizing vegetation indices using Google Earth Engine.

## Features

✅ **NDVI Calculation** - Normalized Difference Vegetation Index with numeric statistics  
✅ **NDVI Map Visualization** - Green-Red gradient map tiles for web rendering  
✅ **NDWI Calculation** - Normalized Difference Water Index  
✅ **LST Calculation** - Land Surface Temperature in Celsius  
✅ **Production Ready** - Enterprise-grade error handling and authentication  
✅ **Zero Client-Side EE** - All Earth Engine code runs in backend only  

---

## API Endpoints

### 1. POST `/api/vegetation/ndvi`
Calculate NDVI statistics for a polygon.

**Request Body:**
```json
{
  "geometry": {
    "type": "Polygon",
    "coordinates": [[[lng, lat], [lng, lat], ...]]
  }
}
```

**Response:**
```json
{
  "index": "NDVI",
  "mean": 0.65,
  "min": 0.12,
  "max": 0.89
}
```

---

### 2. POST `/api/vegetation/ndvi-map`
Generate NDVI map tile URL for visualization.

**Request Body:**
```json
{
  "geometry": {
    "type": "Polygon",
    "coordinates": [[[lng, lat], [lng, lat], ...]]
  }
}
```

**Response:**
```json
{
  "mapId": "projects/earthengine-legacy/maps/abc123",
  "tileUrl": "https://earthengine.googleapis.com/v1alpha/{mapId}/tiles/{z}/{x}/{y}",
  "token": "xyz789"
}
```

**Frontend Integration (Leaflet):**
```javascript
const response = await fetch('http://localhost:5000/api/vegetation/ndvi-map', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ geometry: myPolygon })
});

const { tileUrl } = await response.json();

L.tileLayer(tileUrl, {
  attribution: 'Google Earth Engine',
  opacity: 0.7
}).addTo(map);
```

---

### 3. POST `/api/vegetation/ndwi`
Calculate NDWI statistics.

**Request Body:** Same as NDVI  
**Response:**
```json
{
  "index": "NDWI",
  "mean": 0.23,
  "min": -0.15,
  "max": 0.67
}
```

---

### 4. POST `/api/vegetation/lst`
Calculate Land Surface Temperature.

**Request Body:** Same as NDVI  
**Response:**
```json
{
  "index": "LST",
  "mean": 28.5,
  "min": 22.1,
  "max": 35.8
}
```

---

## Technical Specifications

### Datasets
- **NDVI/NDWI**: `COPERNICUS/S2_SR` (Sentinel-2 Surface Reflectance, 10m resolution)
- **LST**: `MODIS/006/MOD11A2` (MODIS 8-day LST, 1km resolution)

### Formulas
- **NDVI** = (B8 - B4) / (B8 + B4)
- **NDWI** = (B3 - B8) / (B3 + B8)
- **LST** = (Kelvin × 0.02) - 273.15

### NDVI Visualization
- **Min**: -1 (red)
- **Max**: 1 (green)
- **Palette**: `['red', 'yellow', 'lightgreen', 'green']`

---

## Installation & Setup

### Prerequisites
```bash
# Install dependencies
cd backend
npm install
```

### Google Earth Engine Authentication

#### 1. Create Service Account
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable **Earth Engine API**
4. Navigate to **IAM & Admin > Service Accounts**
5. Create Service Account with name: `earth-engine-service`
6. Grant role: **Earth Engine Resource Admin**
7. Create JSON key and download

#### 2. Register Service Account with Earth Engine
```bash
# Using gcloud CLI
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Register the service account
earthengine set_project YOUR_PROJECT_ID
earthengine authenticate --authorization-code YOUR_AUTH_CODE
```

#### 3. Place Credentials
```bash
mkdir backend/credentials
# Copy your service account key to:
# backend/credentials/ee-private-key.json
```

**Example ee-private-key.json structure:**
```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "abc123...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "earth-engine-service@your-project.iam.gserviceaccount.com",
  "client_id": "123456789",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/..."
}
```

---

## Running the Server

### Development Mode
```bash
cd backend
npm run dev
```

### Production Mode
```bash
cd backend
npm run build
npm start
```

### Expected Output
```
🌍 Initializing Google Earth Engine...
✓ Earth Engine initialized successfully
╔════════════════════════════════════════════════╗
║   🌱 PRF Technology Backend Server            ║
║   ✅ Server running on port 5000              ║
║   🌐 Environment: development               ║
║   📡 API: http://localhost:5000/api          ║
║   🏥 Health: http://localhost:5000/api/health  ║
║   🛰️  Earth Engine: READY                       ║
╚════════════════════════════════════════════════╝
```

---

## Testing the APIs

### Using cURL

#### Test NDVI Map
```bash
curl -X POST http://localhost:5000/api/vegetation/ndvi-map \
  -H "Content-Type: application/json" \
  -d '{
    "geometry": {
      "type": "Polygon",
      "coordinates": [[
        [-122.4, 37.8],
        [-122.4, 37.7],
        [-122.3, 37.7],
        [-122.3, 37.8],
        [-122.4, 37.8]
      ]]
    }
  }'
```

#### Test NDVI Stats
```bash
curl -X POST http://localhost:5000/api/vegetation/ndvi \
  -H "Content-Type: application/json" \
  -d '{
    "geometry": {
      "type": "Polygon",
      "coordinates": [[
        [-122.4, 37.8],
        [-122.4, 37.7],
        [-122.3, 37.7],
        [-122.3, 37.8],
        [-122.4, 37.8]
      ]]
    }
  }'
```

---

## Frontend Integration Example

### React + Leaflet
```jsx
import React, { useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';

function NDVILayer({ geometry }) {
  const map = useMap();
  const [loading, setLoading] = useState(false);

  const loadNDVI = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/vegetation/ndvi-map', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geometry })
      });
      
      const { tileUrl } = await response.json();
      
      L.tileLayer(tileUrl, {
        attribution: 'Google Earth Engine - NDVI',
        opacity: 0.7
      }).addTo(map);
      
    } catch (error) {
      console.error('Failed to load NDVI:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button onClick={loadNDVI} disabled={loading}>
      {loading ? 'Loading...' : 'Show NDVI'}
    </button>
  );
}
```

---

## Security Notes

✅ **Backend Only**: All Earth Engine operations run server-side  
✅ **No Credentials Exposed**: Service account keys never reach frontend  
✅ **CORS Configured**: Only allowed origins can access APIs  
✅ **Rate Limiting**: Implement rate limiting in production  
✅ **Authentication**: Add JWT auth to vegetation endpoints if needed  

---

## Folder Structure
```
backend/
├── services/
│   └── gee.js                    # Earth Engine initialization
├── controllers/
│   └── vegetation.controller.js  # NDVI/NDWI/LST logic
├── routes/
│   └── vegetation.routes.js      # API routes
├── credentials/
│   └── ee-private-key.json       # Service account key (gitignored)
├── src/
│   └── server.ts                 # Main server with EE init
├── .env                          # Environment variables
└── package.json                  # Dependencies
```

---

## Troubleshooting

### Error: "Earth Engine not initialized"
- Ensure server starts successfully
- Check credentials file exists at correct path
- Verify service account has Earth Engine access

### Error: "Authentication failed"
- Verify service account JSON is valid
- Check Earth Engine API is enabled in Google Cloud
- Re-download service account key if corrupted

### Error: "No images found"
- Check date range in controller (default: 2023-2024)
- Verify geometry coordinates are valid
- Ensure geometry is within satellite coverage

### NDVI map not displaying
- Check browser console for tile loading errors
- Verify tileUrl format matches Leaflet requirements
- Test URL directly in browser: `{tileUrl}/10/163/395`

---

## Performance Optimization

1. **Caching**: Cache tile URLs for repeated requests
2. **Cloud Optimized**: All processing happens in Google's infrastructure
3. **Async Processing**: Uses callbacks, doesn't block server
4. **Scale Parameter**: Adjust `scale` in reduceRegion for faster results

---

## License
MIT

## Support
For issues with Google Earth Engine, visit: https://developers.google.com/earth-engine
