import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * NDVI Visualization Component
 * Demonstrates complete integration with Google Earth Engine backend
 * 
 * Features:
 * - Draw polygon on map
 * - Calculate NDVI statistics
 * - Display NDVI as colored map layer
 * - Show NDWI and LST values
 */

// Type definitions
interface VegetationStats {
  index: string;
  mean: number;
  min: number;
  max: number;
}

interface GeoJSONPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}

const NDVIVisualization: React.FC = () => {
  const [geometry, setGeometry] = useState<GeoJSONPolygon | null>(null);
  const [ndviStats, setNdviStats] = useState<VegetationStats | null>(null);
  const [ndwiStats, setNdwiStats] = useState<VegetationStats | null>(null);
  const [lstStats, setLstStats] = useState<VegetationStats | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [ndviLayer, setNdviLayer] = useState<L.TileLayer | null>(null);

  const API_BASE_URL = 'http://localhost:5000/api/vegetation';

  // Example polygon (San Francisco farmland)
  const examplePolygon: GeoJSONPolygon = {
    type: 'Polygon',
    coordinates: [[
      [-122.4194, 37.7749],
      [-122.4194, 37.7649],
      [-122.4094, 37.7649],
      [-122.4094, 37.7749],
      [-122.4194, 37.7749]
    ]]
  };

  // Calculate NDVI statistics
  const calculateNDVI = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/ndvi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geometry: geometry || examplePolygon })
      });

      if (!response.ok) throw new Error('Failed to calculate NDVI');
      
      const data = await response.json();
      setNdviStats(data);
    } catch (error) {
      console.error('NDVI Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert('Failed to calculate NDVI: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Generate and display NDVI map
  const showNDVIMap = async (map: LeafletMap) => {
    try {
      setLoading(true);

      // Remove existing NDVI layer if present
      if (ndviLayer) {
        map.removeLayer(ndviLayer);
      }

      const response = await fetch(`${API_BASE_URL}/ndvi-map`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geometry: geometry || examplePolygon })
      });

      if (!response.ok) throw new Error('Failed to generate NDVI map');
      
      const { tileUrl } = await response.json();

      // Add NDVI tile layer to map
      const layer = L.tileLayer(tileUrl, {
        attribution: 'Google Earth Engine - NDVI Visualization',
        opacity: 0.7,
        maxZoom: 18
      });

      layer.addTo(map);
      setNdviLayer(layer);

      // Also fetch statistics
      await calculateNDVI();

    } catch (error) {
      console.error('NDVI Map Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert('Failed to display NDVI map: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Calculate NDWI
  const calculateNDWI = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/ndwi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geometry: geometry || examplePolygon })
      });

      if (!response.ok) throw new Error('Failed to calculate NDWI');
      
      const data = await response.json();
      setNdwiStats(data);
    } catch (error) {
      console.error('NDWI Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert('Failed to calculate NDWI: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Calculate LST
  const calculateLST = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/lst`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geometry: geometry || examplePolygon })
      });

      if (!response.ok) throw new Error('Failed to calculate LST');
      
      const data = await response.json();
      setLstStats(data);
    } catch (error) {
      console.error('LST Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert('Failed to calculate LST: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Calculate all indices
  const calculateAll = async () => {
    await calculateNDVI();
    await calculateNDWI();
    await calculateLST();
  };

  return (
    <div className="ndvi-visualization">
      <h1>🌱 Vegetation Analysis Dashboard</h1>
      
      {/* Map Container */}
      <div className="map-container" style={{ height: '500px', width: '100%' }}>
        <MapContainer
          center={[37.7699, -122.4144]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap contributors'
          />

          {/* Example polygon overlay */}
          {(geometry || examplePolygon) && (
            <Polygon
              positions={
                (geometry || examplePolygon).coordinates[0].map((coord: number[]) => [coord[1], coord[0]])
              }
              color="blue"
              fillOpacity={0.2}
            />
          )}

          <MapController onMapReady={showNDVIMap} />
        </MapContainer>
      </div>

      {/* Control Panel */}
      <div className="control-panel" style={{ marginTop: '20px' }}>
        <h3>Analysis Controls</h3>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button 
            onClick={() => setGeometry(examplePolygon)}
            disabled={loading}
            style={buttonStyle}
          >
            📍 Use Example Area
          </button>

          <button 
            onClick={calculateAll}
            disabled={loading}
            style={{ ...buttonStyle, backgroundColor: '#28a745' }}
          >
            📊 Calculate All Indices
          </button>
        </div>
      </div>

      {/* Results Display */}
      <div className="results-panel" style={{ marginTop: '30px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
          
          {/* NDVI Stats */}
          <div className="stat-card" style={cardStyle}>
            <h3 style={{ color: '#28a745' }}>🌿 NDVI</h3>
            {ndviStats ? (
              <>
                <div style={statRowStyle}>
                  <span>Mean:</span>
                  <strong>{ndviStats.mean.toFixed(3)}</strong>
                </div>
                <div style={statRowStyle}>
                  <span>Min:</span>
                  <strong>{ndviStats.min.toFixed(3)}</strong>
                </div>
                <div style={statRowStyle}>
                  <span>Max:</span>
                  <strong>{ndviStats.max.toFixed(3)}</strong>
                </div>
                <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                  Higher values indicate healthier vegetation
                </div>
              </>
            ) : (
              <p style={{ color: '#999' }}>Click "Calculate All" to see results</p>
            )}
          </div>

          {/* NDWI Stats */}
          <div className="stat-card" style={cardStyle}>
            <h3 style={{ color: '#007bff' }}>💧 NDWI</h3>
            {ndwiStats ? (
              <>
                <div style={statRowStyle}>
                  <span>Mean:</span>
                  <strong>{ndwiStats.mean.toFixed(3)}</strong>
                </div>
                <div style={statRowStyle}>
                  <span>Min:</span>
                  <strong>{ndwiStats.min.toFixed(3)}</strong>
                </div>
                <div style={statRowStyle}>
                  <span>Max:</span>
                  <strong>{ndwiStats.max.toFixed(3)}</strong>
                </div>
                <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                  Higher values indicate more water content
                </div>
              </>
            ) : (
              <p style={{ color: '#999' }}>Click "Calculate All" to see results</p>
            )}
          </div>

          {/* LST Stats */}
          <div className="stat-card" style={cardStyle}>
            <h3 style={{ color: '#dc3545' }}>🌡️ LST</h3>
            {lstStats ? (
              <>
                <div style={statRowStyle}>
                  <span>Mean:</span>
                  <strong>{lstStats.mean.toFixed(1)}°C</strong>
                </div>
                <div style={statRowStyle}>
                  <span>Min:</span>
                  <strong>{lstStats.min.toFixed(1)}°C</strong>
                </div>
                <div style={statRowStyle}>
                  <span>Max:</span>
                  <strong>{lstStats.max.toFixed(1)}°C</strong>
                </div>
                <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                  Land surface temperature in Celsius
                </div>
              </>
            ) : (
              <p style={{ color: '#999' }}>Click "Calculate All" to see results</p>
            )}
          </div>
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div style={loadingOverlayStyle}>
          <div style={spinnerStyle}>🌍 Processing...</div>
        </div>
      )}

      {/* Legend */}
      <div className="legend" style={{ marginTop: '30px', padding: '15px', background: '#f8f9fa', borderRadius: '5px' }}>
        <h4>🎨 NDVI Color Scale</h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ flex: 1, height: '30px', background: 'linear-gradient(to right, red, yellow, lightgreen, green)' }}></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px', fontSize: '12px' }}>
          <span>-1 (No vegetation)</span>
          <span>0 (Sparse)</span>
          <span>+1 (Dense vegetation)</span>
        </div>
      </div>
    </div>
  );
};

// Map Controller Component
interface MapControllerProps {
  onMapReady: (map: LeafletMap) => void;
}

const MapController: React.FC<MapControllerProps> = ({ onMapReady }) => {
  const map = useMap();

  useEffect(() => {
    if (map && onMapReady) {
      onMapReady(map);
    }
  }, [map, onMapReady]);

  return null;
};

// Styles
const buttonStyle = {
  padding: '10px 20px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: 'bold'
};

const cardStyle = {
  padding: '20px',
  backgroundColor: 'white',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  border: '1px solid #e0e0e0'
};

const statRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '8px 0',
  borderBottom: '1px solid #f0f0f0'
};

const loadingOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9999
};

const spinnerStyle = {
  padding: '30px 60px',
  backgroundColor: 'white',
  borderRadius: '10px',
  fontSize: '24px',
  fontWeight: 'bold',
  boxShadow: '0 4px 16px rgba(0,0,0,0.3)'
};

export default NDVIVisualization;
