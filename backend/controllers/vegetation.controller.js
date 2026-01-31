const { getEE } = require('../services/gee');

/**
 * Calculate NDVI statistics for a given geometry
 * Formula: NDVI = (NIR - RED) / (NIR + RED) = (B8 - B4) / (B8 + B4)
 * Dataset: Sentinel-2 Surface Reflectance (COPERNICUS/S2_SR)
 */
const calculateNDVI = async (req, res) => {
  try {
    const { geometry } = req.body;

    if (!geometry) {
      return res.status(400).json({ error: 'Geometry is required' });
    }

    const ee = getEE();

    // Convert GeoJSON to Earth Engine Geometry
    const region = ee.Geometry(geometry);

    // Load Sentinel-2 Surface Reflectance collection
    const collection = ee.ImageCollection('COPERNICUS/S2_SR')
      .filterBounds(region)
      .filterDate('2023-01-01', '2024-12-31')
      .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20));

    // Get the most recent image
    const image = collection.sort('system:time_start', false).first();

    // Calculate NDVI: (NIR - RED) / (NIR + RED)
    const nir = image.select('B8');
    const red = image.select('B4');
    const ndvi = nir.subtract(red).divide(nir.add(red)).rename('NDVI');

    // Clip to region
    const ndviClipped = ndvi.clip(region);

    // Calculate statistics using combined reducer
    const stats = ndviClipped.reduceRegion({
      reducer: ee.Reducer.mean().combine({
        reducer2: ee.Reducer.min(),
        sharedInputs: true
      }).combine({
        reducer2: ee.Reducer.max(),
        sharedInputs: true
      }),
      geometry: region,
      scale: 10,
      maxPixels: 1e9
    });

    // Evaluate the result
    stats.evaluate((result, error) => {
      if (error) {
        console.error('NDVI calculation error:', error);
        return res.status(500).json({ error: 'Failed to calculate NDVI' });
      }

      res.json({
        index: 'NDVI',
        mean: result.NDVI_mean || 0,
        min: result.NDVI_min || 0,
        max: result.NDVI_max || 0
      });
    });

  } catch (error) {
    console.error('NDVI error:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Generate NDVI map visualization with tile URL
 * Returns mapId and tileUrl for rendering on frontend
 * Visualization: Green-Red gradient (min: -1, max: 1)
 */
const generateNDVIMap = async (req, res) => {
  try {
    const { geometry } = req.body;

    if (!geometry) {
      return res.status(400).json({ error: 'Geometry is required' });
    }

    const ee = getEE();

    // Convert GeoJSON to Earth Engine Geometry
    const region = ee.Geometry(geometry);

    // Load Sentinel-2 Surface Reflectance collection
    const collection = ee.ImageCollection('COPERNICUS/S2_SR')
      .filterBounds(region)
      .filterDate('2023-01-01', '2024-12-31')
      .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20));

    // Get the most recent image
    const image = collection.sort('system:time_start', false).first();

    // Calculate NDVI: (NIR - RED) / (NIR + RED)
    const nir = image.select('B8');
    const red = image.select('B4');
    const ndvi = nir.subtract(red).divide(nir.add(red)).rename('NDVI');

    // Clip to region
    const ndviClipped = ndvi.clip(region);

    // Visualization parameters: Green-Red gradient
    const visParams = {
      min: -1,
      max: 1,
      palette: ['red', 'yellow', 'lightgreen', 'green']
    };

    // Generate map tiles
    ndviClipped.getMap(visParams, (mapResult, error) => {
      if (error) {
        console.error('NDVI map generation error:', error);
        return res.status(500).json({ error: 'Failed to generate NDVI map' });
      }

      const mapId = mapResult.mapid;
      const token = mapResult.token;
      const tileUrl = `https://earthengine.googleapis.com/v1alpha/${mapId}/tiles/{z}/{x}/{y}`;

      res.json({
        mapId: mapId,
        tileUrl: tileUrl,
        token: token
      });
    });

  } catch (error) {
    console.error('NDVI map error:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Calculate NDWI statistics for a given geometry
 * Formula: NDWI = (GREEN - NIR) / (GREEN + NIR) = (B3 - B8) / (B3 + B8)
 * Dataset: Sentinel-2 Surface Reflectance (COPERNICUS/S2_SR)
 */
const calculateNDWI = async (req, res) => {
  try {
    const { geometry } = req.body;

    if (!geometry) {
      return res.status(400).json({ error: 'Geometry is required' });
    }

    const ee = getEE();

    // Convert GeoJSON to Earth Engine Geometry
    const region = ee.Geometry(geometry);

    // Load Sentinel-2 Surface Reflectance collection
    const collection = ee.ImageCollection('COPERNICUS/S2_SR')
      .filterBounds(region)
      .filterDate('2023-01-01', '2024-12-31')
      .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20));

    // Get the most recent image
    const image = collection.sort('system:time_start', false).first();

    // Calculate NDWI: (GREEN - NIR) / (GREEN + NIR)
    const green = image.select('B3');
    const nir = image.select('B8');
    const ndwi = green.subtract(nir).divide(green.add(nir)).rename('NDWI');

    // Clip to region
    const ndwiClipped = ndwi.clip(region);

    // Calculate statistics using combined reducer
    const stats = ndwiClipped.reduceRegion({
      reducer: ee.Reducer.mean().combine({
        reducer2: ee.Reducer.min(),
        sharedInputs: true
      }).combine({
        reducer2: ee.Reducer.max(),
        sharedInputs: true
      }),
      geometry: region,
      scale: 10,
      maxPixels: 1e9
    });

    // Evaluate the result
    stats.evaluate((result, error) => {
      if (error) {
        console.error('NDWI calculation error:', error);
        return res.status(500).json({ error: 'Failed to calculate NDWI' });
      }

      res.json({
        index: 'NDWI',
        mean: result.NDWI_mean || 0,
        min: result.NDWI_min || 0,
        max: result.NDWI_max || 0
      });
    });

  } catch (error) {
    console.error('NDWI error:', error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * Calculate LST (Land Surface Temperature) statistics for a given geometry
 * Formula: LST = (Kelvin * 0.02) - 273.15
 * Dataset: MODIS/006/MOD11A2
 */
const calculateLST = async (req, res) => {
  try {
    const { geometry } = req.body;

    if (!geometry) {
      return res.status(400).json({ error: 'Geometry is required' });
    }

    const ee = getEE();

    // Convert GeoJSON to Earth Engine Geometry
    const region = ee.Geometry(geometry);

    // Load MODIS Land Surface Temperature collection
    const collection = ee.ImageCollection('MODIS/006/MOD11A2')
      .filterBounds(region)
      .filterDate('2023-01-01', '2024-12-31')
      .select('LST_Day_1km');

    // Get the most recent image
    const image = collection.sort('system:time_start', false).first();

    // Convert to Celsius: (Kelvin * 0.02) - 273.15
    const lst = image.multiply(0.02).subtract(273.15).rename('LST');

    // Clip to region
    const lstClipped = lst.clip(region);

    // Calculate statistics using combined reducer
    const stats = lstClipped.reduceRegion({
      reducer: ee.Reducer.mean().combine({
        reducer2: ee.Reducer.min(),
        sharedInputs: true
      }).combine({
        reducer2: ee.Reducer.max(),
        sharedInputs: true
      }),
      geometry: region,
      scale: 1000,
      maxPixels: 1e9
    });

    // Evaluate the result
    stats.evaluate((result, error) => {
      if (error) {
        console.error('LST calculation error:', error);
        return res.status(500).json({ error: 'Failed to calculate LST' });
      }

      res.json({
        index: 'LST',
        mean: result.LST_mean || 0,
        min: result.LST_min || 0,
        max: result.LST_max || 0
      });
    });

  } catch (error) {
    console.error('LST error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  calculateNDVI,
  generateNDVIMap,
  calculateNDWI,
  calculateLST
};
