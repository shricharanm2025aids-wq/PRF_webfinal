import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Satellite, 
  RefreshCw, 
  Leaf, 
  Droplets, 
  Thermometer,
  AlertCircle,
  ExternalLink,
  Maximize2
} from 'lucide-react';

interface VegetationStats {
  index: string;
  mean: number;
  min: number;
  max: number;
}

interface GeeViewerProps {
  geometry?: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  landId?: string;
  showFullInterface?: boolean;
}

export function GeeViewer({ geometry, landId, showFullInterface = false }: GeeViewerProps) {
  const [ndviStats, setNdviStats] = useState<VegetationStats | null>(null);
  const [ndwiStats, setNdwiStats] = useState<VegetationStats | null>(null);
  const [lstStats, setLstStats] = useState<VegetationStats | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL = 'http://localhost:5000/api/vegetation';

  // Example geometry for demonstration (San Francisco area)
  const defaultGeometry = {
    type: 'Polygon' as const,
    coordinates: [[
      [-122.4194, 37.7749],
      [-122.4194, 37.7649],
      [-122.4094, 37.7649],
      [-122.4094, 37.7749],
      [-122.4194, 37.7749]
    ]]
  };

  const activeGeometry = geometry || defaultGeometry;

  // Fetch NDVI statistics
  const fetchNDVI = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ndvi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geometry: activeGeometry })
      });

      if (!response.ok) throw new Error('Failed to fetch NDVI');
      const data = await response.json();
      setNdviStats(data);
    } catch (err) {
      console.error('NDVI Error:', err);
      throw err;
    }
  };

  // Fetch NDWI statistics
  const fetchNDWI = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ndwi`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geometry: activeGeometry })
      });

      if (!response.ok) throw new Error('Failed to fetch NDWI');
      const data = await response.json();
      setNdwiStats(data);
    } catch (err) {
      console.error('NDWI Error:', err);
      throw err;
    }
  };

  // Fetch LST statistics
  const fetchLST = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/lst`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ geometry: activeGeometry })
      });

      if (!response.ok) throw new Error('Failed to fetch LST');
      const data = await response.json();
      setLstStats(data);
    } catch (err) {
      console.error('LST Error:', err);
      throw err;
    }
  };

  // Fetch all vegetation data
  const fetchAllData = async () => {
    setLoading(true);
    setError(null);

    try {
      await Promise.all([
        fetchNDVI(),
        fetchNDWI(),
        fetchLST()
      ]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch vegetation data';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch on mount if geometry is provided
  useEffect(() => {
    if (geometry || showFullInterface) {
      fetchAllData();
    }
  }, [geometry, landId]);

  // Get health status based on NDVI
  const getHealthStatus = (ndvi: number): { label: string; color: string } => {
    if (ndvi > 0.6) return { label: 'Excellent', color: 'bg-[#4a7c59]' };
    if (ndvi > 0.4) return { label: 'Good', color: 'bg-[#6b8e5f]' };
    if (ndvi > 0.2) return { label: 'Fair', color: 'bg-[#e8b449]' };
    return { label: 'Poor', color: 'bg-[#c44536]' };
  };

  // Get water status based on NDWI
  const getWaterStatus = (ndwi: number): { label: string; color: string } => {
    if (ndwi > 0.3) return { label: 'High', color: 'bg-[#4a7c59]' };
    if (ndwi > 0.1) return { label: 'Moderate', color: 'bg-[#6b8e5f]' };
    if (ndwi > -0.1) return { label: 'Low', color: 'bg-[#e8b449]' };
    return { label: 'Very Low', color: 'bg-[#c44536]' };
  };

  // Format LST value
  const formatLST = (lst: number): string => {
    return `${lst.toFixed(1)}°C`;
  };

  // Compact view for dashboard - Direct iframe embed (no fetch, no errors)
  if (!showFullInterface) {
    return (
      <div className="space-y-3">
        {/* Direct iframe embed of Google Earth Engine App */}
        <div className="rounded-lg overflow-hidden border-2 border-[#4a7c59]/30">
          <iframe 
            src="https://prescion-resilience-farmers.projects.earthengine.app/view/orginal-boundary"
            style={{ width: '100%', height: '350px', border: 'none' }}
            title="Google Earth Engine NDVI Viewer"
            allow="geolocation"
          />
        </div>

        {/* Info text below the map */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-[#6b7669]">
            <Satellite className="h-4 w-4 text-[#4a7c59]" />
            <span>Live Earth Engine Satellite View</span>
          </div>
          <a 
            href="https://prescion-resilience-farmers.projects.earthengine.app/view/orginal-boundary"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[#4a7c59] hover:underline"
          >
            <span className="text-xs">Open Full View</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    );
  }

  // Full interface view
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Satellite className="h-5 w-5 text-[#4a7c59]" />
                Google Earth Engine Viewer
              </CardTitle>
              <CardDescription className="mt-1">
                Real-time vegetation and environmental analysis
              </CardDescription>
            </div>
            <Button
              onClick={fetchAllData}
              disabled={loading}
              className="bg-[#4a7c59] hover:bg-[#3d6849] text-white"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert className="bg-[#c44536]/10 border-[#c44536]">
              <AlertCircle className="h-4 w-4 text-[#c44536]" />
              <AlertDescription className="text-[#2c3e2d]">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Statistics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* NDVI Card */}
            <Card className="border-[#4a7c59]/20">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-[#4a7c59]" />
                  <CardTitle className="text-base">NDVI - Vegetation Health</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-20 w-full" />
                ) : ndviStats ? (
                  <div className="space-y-2">
                    <p className="text-3xl font-bold text-[#2c3e2d]">
                      {ndviStats.mean.toFixed(3)}
                    </p>
                    <Badge className={`${getHealthStatus(ndviStats.mean).color} text-white`}>
                      {getHealthStatus(ndviStats.mean).label}
                    </Badge>
                    <div className="text-sm text-[#6b7669] space-y-1 pt-2">
                      <p>Min: {ndviStats.min.toFixed(3)}</p>
                      <p>Max: {ndviStats.max.toFixed(3)}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#6b7669]">No data available</p>
                )}
              </CardContent>
            </Card>

            {/* NDWI Card */}
            <Card className="border-[#4a7c59]/20">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Droplets className="h-5 w-5 text-[#4a7c59]" />
                  <CardTitle className="text-base">NDWI - Water Content</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-20 w-full" />
                ) : ndwiStats ? (
                  <div className="space-y-2">
                    <p className="text-3xl font-bold text-[#2c3e2d]">
                      {ndwiStats.mean.toFixed(3)}
                    </p>
                    <Badge className={`${getWaterStatus(ndwiStats.mean).color} text-white`}>
                      {getWaterStatus(ndwiStats.mean).label}
                    </Badge>
                    <div className="text-sm text-[#6b7669] space-y-1 pt-2">
                      <p>Min: {ndwiStats.min.toFixed(3)}</p>
                      <p>Max: {ndwiStats.max.toFixed(3)}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#6b7669]">No data available</p>
                )}
              </CardContent>
            </Card>

            {/* LST Card */}
            <Card className="border-[#4a7c59]/20">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Thermometer className="h-5 w-5 text-[#c44536]" />
                  <CardTitle className="text-base">LST - Surface Temperature</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-20 w-full" />
                ) : lstStats ? (
                  <div className="space-y-2">
                    <p className="text-3xl font-bold text-[#2c3e2d]">
                      {formatLST(lstStats.mean)}
                    </p>
                    <Badge className="bg-[#8b9d83] text-white">
                      Surface Temp
                    </Badge>
                    <div className="text-sm text-[#6b7669] space-y-1 pt-2">
                      <p>Min: {formatLST(lstStats.min)}</p>
                      <p>Max: {formatLST(lstStats.max)}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-[#6b7669]">No data available</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Map Viewer */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>NDVI Map Visualization</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open('/gee.html', '_blank')}
                  className="border-[#4a7c59] text-[#4a7c59] hover:bg-[#4a7c59]/10"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open in New Tab
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="w-full h-[500px] border rounded-lg overflow-hidden bg-[#f5f4f0]">
                <iframe 
                  src="/gee.html"
                  className="w-full h-full border-0"
                  title="Earth Engine Map Viewer"
                />
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
