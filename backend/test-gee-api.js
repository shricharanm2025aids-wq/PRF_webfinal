#!/usr/bin/env node

/**
 * Test script for Google Earth Engine Vegetation APIs
 * Run: node test-gee-api.js
 * 
 * This script tests all four vegetation endpoints with a sample polygon
 */

const https = require('https');
const http = require('http');

const API_BASE_URL = 'http://localhost:5000/api/vegetation';

// Sample polygon (San Francisco Bay Area)
const testGeometry = {
  type: 'Polygon',
  coordinates: [[
    [-122.4194, 37.7749],
    [-122.4194, 37.7649],
    [-122.4094, 37.7649],
    [-122.4094, 37.7749],
    [-122.4194, 37.7749]
  ]]
};

// Helper function to make POST requests
function makeRequest(endpoint, data) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint);
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(JSON.stringify(data))
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body)
          });
        } catch (err) {
          resolve({
            status: res.statusCode,
            data: body
          });
        }
      });
    });

    req.on('error', reject);
    req.write(JSON.stringify(data));
    req.end();
  });
}

// Test functions
async function testNDVI() {
  console.log('\n📊 Testing NDVI Calculation...');
  try {
    const result = await makeRequest(`${API_BASE_URL}/ndvi`, { geometry: testGeometry });
    
    if (result.status === 200) {
      console.log('✅ NDVI Calculation: SUCCESS');
      console.log(`   Mean: ${result.data.mean.toFixed(3)}`);
      console.log(`   Min:  ${result.data.min.toFixed(3)}`);
      console.log(`   Max:  ${result.data.max.toFixed(3)}`);
      return true;
    } else {
      console.log('❌ NDVI Calculation: FAILED');
      console.log(`   Status: ${result.status}`);
      console.log(`   Error: ${JSON.stringify(result.data)}`);
      return false;
    }
  } catch (error) {
    console.log('❌ NDVI Calculation: ERROR');
    console.log(`   ${error.message}`);
    return false;
  }
}

async function testNDVIMap() {
  console.log('\n🗺️  Testing NDVI Map Generation...');
  try {
    const result = await makeRequest(`${API_BASE_URL}/ndvi-map`, { geometry: testGeometry });
    
    if (result.status === 200 && result.data.tileUrl) {
      console.log('✅ NDVI Map Generation: SUCCESS');
      console.log(`   Map ID: ${result.data.mapId}`);
      console.log(`   Tile URL: ${result.data.tileUrl.substring(0, 60)}...`);
      return true;
    } else {
      console.log('❌ NDVI Map Generation: FAILED');
      console.log(`   Status: ${result.status}`);
      console.log(`   Error: ${JSON.stringify(result.data)}`);
      return false;
    }
  } catch (error) {
    console.log('❌ NDVI Map Generation: ERROR');
    console.log(`   ${error.message}`);
    return false;
  }
}

async function testNDWI() {
  console.log('\n💧 Testing NDWI Calculation...');
  try {
    const result = await makeRequest(`${API_BASE_URL}/ndwi`, { geometry: testGeometry });
    
    if (result.status === 200) {
      console.log('✅ NDWI Calculation: SUCCESS');
      console.log(`   Mean: ${result.data.mean.toFixed(3)}`);
      console.log(`   Min:  ${result.data.min.toFixed(3)}`);
      console.log(`   Max:  ${result.data.max.toFixed(3)}`);
      return true;
    } else {
      console.log('❌ NDWI Calculation: FAILED');
      console.log(`   Status: ${result.status}`);
      console.log(`   Error: ${JSON.stringify(result.data)}`);
      return false;
    }
  } catch (error) {
    console.log('❌ NDWI Calculation: ERROR');
    console.log(`   ${error.message}`);
    return false;
  }
}

async function testLST() {
  console.log('\n🌡️  Testing LST Calculation...');
  try {
    const result = await makeRequest(`${API_BASE_URL}/lst`, { geometry: testGeometry });
    
    if (result.status === 200) {
      console.log('✅ LST Calculation: SUCCESS');
      console.log(`   Mean: ${result.data.mean.toFixed(1)}°C`);
      console.log(`   Min:  ${result.data.min.toFixed(1)}°C`);
      console.log(`   Max:  ${result.data.max.toFixed(1)}°C`);
      return true;
    } else {
      console.log('❌ LST Calculation: FAILED');
      console.log(`   Status: ${result.status}`);
      console.log(`   Error: ${JSON.stringify(result.data)}`);
      return false;
    }
  } catch (error) {
    console.log('❌ LST Calculation: ERROR');
    console.log(`   ${error.message}`);
    return false;
  }
}

// Main test runner
async function runTests() {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║  🌍 Google Earth Engine API Test Suite       ║');
  console.log('╚════════════════════════════════════════════════╝');
  console.log(`\n📍 Test Location: San Francisco Bay Area`);
  console.log(`🌐 API Base URL: ${API_BASE_URL}`);

  // Check if server is running
  console.log('\n🔍 Checking if server is running...');
  try {
    await makeRequest('http://localhost:5000/api/health', {});
    console.log('✅ Server is running\n');
  } catch (error) {
    console.log('❌ Server is not running!');
    console.log('   Please start the backend server:');
    console.log('   cd backend && npm run dev\n');
    process.exit(1);
  }

  // Run all tests
  const results = {
    ndvi: await testNDVI(),
    ndviMap: await testNDVIMap(),
    ndwi: await testNDWI(),
    lst: await testLST()
  };

  // Summary
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║  📊 Test Results Summary                      ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  const passed = Object.values(results).filter(r => r).length;
  const total = Object.keys(results).length;

  console.log(`NDVI Calculation:      ${results.ndvi ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`NDVI Map Generation:   ${results.ndviMap ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`NDWI Calculation:      ${results.ndwi ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`LST Calculation:       ${results.lst ? '✅ PASS' : '❌ FAIL'}`);

  console.log(`\n📈 Score: ${passed}/${total} tests passed`);

  if (passed === total) {
    console.log('\n🎉 All tests passed! Your GEE integration is working perfectly.');
    process.exit(0);
  } else {
    console.log('\n⚠️  Some tests failed. Check the logs above for details.');
    console.log('\nCommon issues:');
    console.log('1. Earth Engine credentials not configured');
    console.log('2. Service account lacks permissions');
    console.log('3. Earth Engine API not enabled');
    console.log('\nSee SETUP_INSTRUCTIONS.md for help.');
    process.exit(1);
  }
}

// Run tests
runTests().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
