const ee = require('@google/earthengine');
const path = require('path');
const fs = require('fs');

let eeInitialized = false;

/**
 * Initialize Google Earth Engine once at server startup
 * Uses service account authentication
 */
const initializeEarthEngine = () => {
  return new Promise((resolve, reject) => {
    if (eeInitialized) {
      console.log('✓ Earth Engine already initialized');
      return resolve();
    }

    console.log('Initializing Google Earth Engine...');

    // Use service account authentication
    try {
      const keyPath = path.resolve(__dirname, '../credentials/ee-private-key.json');
      const privateKey = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
    
      ee.data.authenticateViaPrivateKey(
        privateKey,
        () => {
          ee.initialize(
            null,
            null,
            () => {
              eeInitialized = true;
              console.log('✓ Earth Engine initialized successfully');
              resolve();
            },
            (error) => {
              console.error('✗ Earth Engine initialization failed:', error);
              reject(error);
            }
          );
        },
        (error) => {
          console.error('✗ Earth Engine authentication failed:', error);
          reject(error);
        }
      );
    } catch (error) {
      console.error('✗ Failed to load credentials file:', error);
      reject(error);
    }
  });
};

/**
 * Get Earth Engine instance
 * @returns {Object} Initialized Earth Engine module
 */
const getEE = () => {
  if (!eeInitialized) {
    throw new Error('Earth Engine not initialized. Call initializeEarthEngine() first.');
  }
  return ee;
};

/**
 * Check if Earth Engine is initialized
 * @returns {Boolean}
 */
const isInitialized = () => {
  return eeInitialized;
};

module.exports = {
  initializeEarthEngine,
  getEE,
  isInitialized
};
