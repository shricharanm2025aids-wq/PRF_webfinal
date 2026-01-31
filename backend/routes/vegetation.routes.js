const express = require('express');
const router = express.Router();
const {
  calculateNDVI,
  generateNDVIMap,
  calculateNDWI,
  calculateLST
} = require('../controllers/vegetation.controller');

/**
 * POST /api/vegetation/ndvi
 * Calculate NDVI statistics for a given geometry
 * Body: { geometry: GeoJSON Polygon }
 * Response: { index: "NDVI", mean: number, min: number, max: number }
 */
router.post('/ndvi', calculateNDVI);

/**
 * POST /api/vegetation/ndvi-map
 * Generate NDVI map visualization with tile URL
 * Body: { geometry: GeoJSON Polygon }
 * Response: { mapId: string, tileUrl: string, token: string }
 */
router.post('/ndvi-map', generateNDVIMap);

/**
 * POST /api/vegetation/ndwi
 * Calculate NDWI statistics for a given geometry
 * Body: { geometry: GeoJSON Polygon }
 * Response: { index: "NDWI", mean: number, min: number, max: number }
 */
router.post('/ndwi', calculateNDWI);

/**
 * POST /api/vegetation/lst
 * Calculate LST statistics for a given geometry
 * Body: { geometry: GeoJSON Polygon }
 * Response: { index: "LST", mean: number, min: number, max: number }
 */
router.post('/lst', calculateLST);

module.exports = router;
