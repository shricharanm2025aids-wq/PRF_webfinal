# Google Earth Engine Setup Instructions

## Quick Setup Guide for PRF Technology Backend

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

This will install `@google/earthengine` and all other required packages.

---

### Step 2: Google Cloud Project Setup

1. **Create Google Cloud Project**
   - Visit [Google Cloud Console](https://console.cloud.google.com)
   - Click "Select a Project" → "New Project"
   - Name: `prf-technology-ee` (or your choice)
   - Click "Create"

2. **Enable Earth Engine API**
   - In Google Cloud Console, go to "APIs & Services" → "Library"
   - Search for "Earth Engine API"
   - Click "Enable"

---

### Step 3: Create Service Account

1. **Navigate to Service Accounts**
   - In Google Cloud Console: "IAM & Admin" → "Service Accounts"
   - Click "Create Service Account"

2. **Configure Service Account**
   - **Name**: `earth-engine-service`
   - **ID**: `earth-engine-service` (auto-generated)
   - **Description**: `Service account for Earth Engine API access`
   - Click "Create and Continue"

3. **Grant Permissions**
   - **Role**: Select "Earth Engine Resource Admin"
   - Click "Continue"
   - Click "Done"

4. **Generate Key**
   - Click on the created service account
   - Go to "Keys" tab
   - Click "Add Key" → "Create New Key"
   - Choose "JSON"
   - Click "Create"
   - **File will download automatically** - save it securely

---

### Step 4: Register Service Account with Earth Engine

Earth Engine requires service accounts to be registered. You have two options:

#### Option A: Using Earth Engine Code Editor (Recommended)

1. Visit [Google Earth Engine](https://code.earthengine.google.com/)
2. Sign in with your Google account
3. If first time: Accept terms and register for Earth Engine
4. Once registered, your project will have Earth Engine access

5. **Link Service Account to Earth Engine Project:**
   - Open Cloud Shell in Google Cloud Console
   - Run:
   ```bash
   gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
     --member="serviceAccount:earth-engine-service@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
     --role="roles/earthengine.writer"
   ```

#### Option B: Using Command Line

```bash
# Install Earth Engine CLI
pip install earthengine-api

# Authenticate
earthengine authenticate

# Set project
earthengine set_project YOUR_PROJECT_ID

# Test access
earthengine asset ls
```

---

### Step 5: Place Credentials in Backend

1. **Create credentials directory:**
   ```bash
   cd backend
   mkdir credentials
   ```

2. **Copy the downloaded JSON key:**
   - Rename it to: `ee-private-key.json`
   - Move it to: `backend/credentials/ee-private-key.json`

3. **Verify file structure:**
   ```
   backend/
   ├── credentials/
   │   └── ee-private-key.json  ← Your service account key
   ├── services/
   │   └── gee.js
   └── ...
   ```

4. **Add to .gitignore:**
   ```bash
   echo "credentials/" >> backend/.gitignore
   ```

---

### Step 6: Verify Setup

1. **Start the backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Expected output:**
   ```
   🌍 Initializing Google Earth Engine...
   ✓ Earth Engine initialized successfully
   
   ╔════════════════════════════════════════════════╗
   ║   🌱 PRF Technology Backend Server            ║
   ║   ✅ Server running on port 5000              ║
   ║   🛰️  Earth Engine: READY                       ║
   ╚════════════════════════════════════════════════╝
   ```

3. **Test API:**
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

   Expected response:
   ```json
   {
     "index": "NDVI",
     "mean": 0.45,
     "min": 0.12,
     "max": 0.78
   }
   ```

---

### Step 7: Test NDVI Map Visualization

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

Expected response:
```json
{
  "mapId": "projects/earthengine-legacy/maps/abc123...",
  "tileUrl": "https://earthengine.googleapis.com/v1alpha/{mapId}/tiles/{z}/{x}/{y}",
  "token": "xyz789..."
}
```

---

## Troubleshooting

### ❌ Error: "Authentication failed"

**Solution:**
- Verify JSON key file path is correct
- Check service account has Earth Engine role
- Re-download service account key if corrupted

### ❌ Error: "Earth Engine API not enabled"

**Solution:**
```bash
gcloud services enable earthengine.googleapis.com --project=YOUR_PROJECT_ID
```

### ❌ Error: "Permission denied"

**Solution:**
- Ensure service account has "Earth Engine Resource Admin" role
- Wait 5-10 minutes for permissions to propagate
- Try:
```bash
gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:earth-engine-service@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/earthengine.writer"
```

### ❌ Error: "Cannot find module '@google/earthengine'"

**Solution:**
```bash
cd backend
npm install @google/earthengine
```

---

## Security Best Practices

1. **Never commit credentials:**
   ```bash
   # backend/.gitignore
   credentials/
   .env
   *.json
   ```

2. **Use environment variables for project ID:**
   ```bash
   # backend/.env
   GEE_PROJECT_ID=your-project-id
   ```

3. **Rotate keys periodically:**
   - Generate new service account keys every 90 days
   - Delete old keys after rotation

4. **Restrict service account permissions:**
   - Only grant necessary Earth Engine roles
   - Use separate accounts for dev/prod

---

## Production Deployment

### Environment Variables
```bash
# backend/.env.production
NODE_ENV=production
GEE_PROJECT_ID=your-production-project-id
```

### Docker Configuration
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY . .
RUN npm run build

# Copy credentials (use secrets management in production)
COPY credentials/ credentials/

CMD ["npm", "start"]
```

### Using Cloud Secret Manager (Recommended)
```bash
# Store credentials in Google Secret Manager
gcloud secrets create ee-service-account-key \
  --data-file=credentials/ee-private-key.json \
  --replication-policy="automatic"

# Update code to fetch from Secret Manager
```

---

## Next Steps

1. ✅ Backend APIs are ready
2. 🎨 Integrate frontend map visualization
3. 🔐 Add authentication to vegetation endpoints
4. 📊 Build user dashboard with NDVI charts
5. 🚀 Deploy to production

---

## Resources

- [Earth Engine Documentation](https://developers.google.com/earth-engine)
- [Service Account Guide](https://developers.google.com/earth-engine/guides/service_account)
- [Earth Engine API Reference](https://developers.google.com/earth-engine/apidocs)
- [Sentinel-2 Dataset](https://developers.google.com/earth-engine/datasets/catalog/COPERNICUS_S2_SR)
- [MODIS LST Dataset](https://developers.google.com/earth-engine/datasets/catalog/MODIS_006_MOD11A2)

---

## Support

For Earth Engine issues:
- [Earth Engine Help Forum](https://groups.google.com/g/google-earth-engine-developers)
- [Stack Overflow - google-earth-engine](https://stackoverflow.com/questions/tagged/google-earth-engine)

For backend issues:
- Check server logs: `npm run dev`
- Enable debug mode: `DEBUG=* npm run dev`
