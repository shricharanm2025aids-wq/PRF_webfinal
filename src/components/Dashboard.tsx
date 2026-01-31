import React, { useState, useEffect } from 'react';
import { AppHeader } from './AppHeader';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Skeleton } from './ui/skeleton';
import { GeeViewer } from './GeeViewer';
import type { PersonalDetails } from './PersonalDetailsPage';
import type { LandData } from '../App';
import { 
  LayoutDashboard, 
  MapPin, 
  User, 
  LogOut,
  CloudRain,
  Leaf,
  TrendingUp,
  Activity,
  RefreshCw,
  ChevronRight,
  Settings,
  AlertCircle,
  AlertTriangle,
  Bell
} from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface DashboardProps {
  onNavigate: (page: string) => void;
  onLogout: () => void;
  userData: {
    username: string;
    personalDetails?: PersonalDetails;
    lands: LandData[];
    activeLandId: string | null;
    lastUpdated?: string;
  };
}

const MOCK_ALERTS = [
  { 
    id: '1', 
    severity: 'high' as const, 
    title: 'Drought Risk Alert', 
    message: 'Low rainfall predicted for next 2 weeks. Consider irrigation.',
    time: '2 hours ago',
    mutable: false
  },
  { 
    id: '2', 
    severity: 'medium' as const, 
    title: 'Pest Detection Warning', 
    message: 'Increased pest activity detected in nearby areas.',
    time: '5 hours ago',
    mutable: true
  },
  { 
    id: '3', 
    severity: 'low' as const, 
    title: 'Fertilizer Recommendation', 
    message: 'Optimal time for nitrogen application based on soil analysis.',
    time: '1 day ago',
    mutable: true
  },
];

export function Dashboard({ onNavigate, onLogout, userData }: DashboardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [alerts, setAlerts] = useState(MOCK_ALERTS);
  const [mutedAlerts, setMutedAlerts] = useState<string[]>([]);
  
  // NDVI data state for synchronization with gee.html
  const [cropHealth, setCropHealth] = useState<string>('Good');
  const [ndviMean, setNdviMean] = useState<string>('0.720');
  const [lastUpdate, setLastUpdate] = useState<string>('2h ago');

  const { personalDetails, lands, activeLandId, lastUpdated } = userData;
  const activeLand = lands.find(land => land.id === activeLandId);
  const hasActiveLand = activeLand && activeLand.surveyNumber && activeLand.state && activeLand.city;

  const visibleAlerts = alerts.filter(alert => !mutedAlerts.includes(alert.id));

  // Load NDVI data from localStorage on component mount
  useEffect(() => {
    const loadNDVIData = () => {
      try {
        const storedHealth = localStorage.getItem('ndvi_crop_health');
        const storedMean = localStorage.getItem('ndvi_mean');
        const storedUpdate = localStorage.getItem('ndvi_last_update');
        
        if (storedHealth) setCropHealth(storedHealth);
        if (storedMean) setNdviMean(storedMean);
        if (storedUpdate) setLastUpdate(storedUpdate);
        
        console.log('✅ Dashboard loaded NDVI data:', { storedHealth, storedMean, storedUpdate });
      } catch (error) {
        console.error('❌ Error loading NDVI data:', error);
      }
    };
    
    // Load initial data
    loadNDVIData();
    
    // Listen for NDVI data updates from gee.html
    const handleNDVIUpdate = (event: any) => {
      const { status, mean, lastUpdate: update } = event.detail;
      if (status) setCropHealth(status);
      if (mean) setNdviMean(mean.toFixed(3));
      if (update) setLastUpdate(update);
      
      console.log('✅ Dashboard received NDVI update:', event.detail);
    };
    
    window.addEventListener('ndviDataUpdated', handleNDVIUpdate);
    
    // Cleanup listener on unmount
    return () => {
      window.removeEventListener('ndviDataUpdated', handleNDVIUpdate);
    };
  }, []);

  const handleRefresh = () => {
    setIsLoading(true);
    
    // Reload NDVI data from localStorage when refreshing
    try {
      const storedHealth = localStorage.getItem('ndvi_crop_health');
      const storedMean = localStorage.getItem('ndvi_mean');
      const storedUpdate = localStorage.getItem('ndvi_last_update');
      
      if (storedHealth) setCropHealth(storedHealth);
      if (storedMean) setNdviMean(storedMean);
      if (storedUpdate) setLastUpdate(storedUpdate);
    } catch (error) {
      console.error('❌ Error refreshing NDVI data:', error);
    }
    
    setTimeout(() => setIsLoading(false), 1500);
  };

  const handleMuteAlert = (alertId: string) => {
    setMutedAlerts(prev => [...prev, alertId]);
  };

  const getSeverityColor = (severity: 'high' | 'medium' | 'low') => {
    switch (severity) {
      case 'high': return 'bg-[#c44536] text-white';
      case 'medium': return 'bg-[#e8b449] text-[#2c3e2d]';
      case 'low': return 'bg-[#8b9d83] text-white';
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f7]">
      <AppHeader 
        onNotificationClick={() => {}}
        onProfileClick={() => onNavigate('profile')}
        notificationCount={0}
      />

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className="hidden lg:block w-64 border-r bg-white min-h-[calc(100vh-4rem)] sticky top-16">
          <nav className="p-4 space-y-2">
            <Button 
              variant="ghost" 
              className="w-full justify-start bg-[#4a7c59]/10 text-[#4a7c59] hover:bg-[#4a7c59]/20"
              onClick={() => onNavigate('dashboard')}
            >
              <LayoutDashboard className="mr-3 h-5 w-5" />
              Dashboard
            </Button>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-[#2c3e2d] hover:bg-[#e8e6e1]"
              onClick={() => onNavigate('my-land')}
            >
              <MapPin className="mr-3 h-5 w-5" />
              My Land
            </Button>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-[#2c3e2d] hover:bg-[#e8e6e1]"
              onClick={() => onNavigate('profile')}
            >
              <User className="mr-3 h-5 w-5" />
              Profile
            </Button>
            <Button 
              variant="ghost" 
              className="w-full justify-start text-[#2c3e2d] hover:bg-[#e8e6e1]"
              onClick={() => onNavigate('settings')}
            >
              <Settings className="mr-3 h-5 w-5" />
              Settings
            </Button>
            <div className="pt-4 border-t">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-[#c44536] hover:bg-[#c44536]/10"
                onClick={onLogout}
              >
                <LogOut className="mr-3 h-5 w-5" />
                Logout
              </Button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-[32px] text-[#2c3e2d] tracking-tight" style={{ fontWeight: 600 }}>
                  Farm Dashboard
                </h1>
                <p className="text-[15px] text-[#6b7669] mt-1">
                  Monitor your farm's health and get actionable insights
                </p>
              </div>
              <Button 
                onClick={handleRefresh}
                variant="outline"
                className="border-[#4a7c59] text-[#4a7c59] hover:bg-[#4a7c59]/10"
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh Data
              </Button>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border-[#4a7c59]/20 bg-gradient-to-br from-white to-[#f5f4f0]">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-[15px] text-[#6b7669]">Crop Health</CardTitle>
                    <Leaf className="h-5 w-5 text-[#4a7c59]" />
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <p className="text-[28px] text-[#2c3e2d]" style={{ fontWeight: 600 }}>{cropHealth}</p>
                      <p className="text-[13px] text-[#4a7c59] flex items-center gap-1 mt-1">
                        NDVI Mean: {ndviMean}
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-[#4a7c59]/20 bg-gradient-to-br from-white to-[#f5f4f0]">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-[15px] text-[#6b7669]">Weather Today</CardTitle>
                    <CloudRain className="h-5 w-5 text-[#6b8e5f]" />
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <>
                      <p className="text-[28px] text-[#2c3e2d]" style={{ fontWeight: 600 }}>28°C</p>
                      <p className="text-[13px] text-[#6b7669] mt-1">Partly cloudy, 40% rain</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-[#4a7c59]/20 bg-gradient-to-br from-white to-[#f5f4f0]">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-[15px] text-[#6b7669]">Risk Level</CardTitle>
                    <AlertTriangle className="h-5 w-5 text-[#e8b449]" />
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <p className="text-[28px] text-[#2c3e2d]" style={{ fontWeight: 600 }}>Medium</p>
                      <p className="text-[13px] text-[#6b7669] mt-1">Drought & pest risk</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-[#4a7c59]/20 bg-gradient-to-br from-white to-[#f5f4f0]">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-[15px] text-[#6b7669]">Last Updated</CardTitle>
                    <Activity className="h-5 w-5 text-[#8b9d83]" />
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-28" />
                  ) : (
                    <>
                      <p className="text-[28px] text-[#2c3e2d]" style={{ fontWeight: 600 }}>{lastUpdate}</p>
                      <p className="text-[13px] text-[#6b7669] mt-1">NDVI data synchronized</p>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Land Overview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Active Land Overview</CardTitle>
                    <CardDescription className="mt-1">
                      Currently selected land parcel
                    </CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onNavigate('my-land')}
                    className="border-[#4a7c59] text-[#4a7c59] hover:bg-[#4a7c59]/10"
                  >
                    Manage Lands
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {!hasActiveLand ? (
                  <Alert className="bg-[#e8b449]/10 border-[#e8b449]">
                    <AlertCircle className="h-4 w-4 text-[#e8b449]" />
                    <AlertDescription className="text-[#2c3e2d]">
                      <p className="mb-2" style={{ fontWeight: 600 }}>
                        {lands.length === 0 
                          ? 'No land registered yet'
                          : 'Please select an active land'}
                      </p>
                      <Button
                        size="sm"
                        onClick={() => onNavigate('my-land')}
                        className="bg-[#4a7c59] hover:bg-[#3d6849] text-white mt-2"
                      >
                        {lands.length === 0 ? 'Add Land' : 'View My Lands'}
                      </Button>
                    </AlertDescription>
                  </Alert>
                ) : (
                  <div className="p-4 rounded-xl border-2 border-[#4a7c59] bg-[#4a7c59]/5">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1 flex-1">
                          <p className="text-[16px] text-[#2c3e2d]" style={{ fontWeight: 600 }}>
                            Survey No. {activeLand.surveyNumber}
                          </p>
                          <div className="flex items-center gap-2 text-[14px] text-[#6b7669]">
                            <MapPin className="h-4 w-4" />
                            {activeLand.city}, {activeLand.state}
                          </div>
                          {activeLand.address && (
                            <p className="text-[13px] text-[#8b9d83] mt-2">
                              {activeLand.address}
                            </p>
                          )}
                        </div>
                        <ChevronRight className="h-5 w-5 text-[#6b7669] shrink-0" />
                      </div>
                      
                      <div className="pt-3 border-t border-[#e8e6e1]">
                        <GeeViewer 
                          landId={activeLand.id}
                          showFullInterface={false}
                        />
                      </div>

                      {lastUpdated && (
                        <div className="pt-3 border-t border-[#e8e6e1]">
                          <p className="text-[12px] text-[#6b7669] flex items-center gap-2">
                            <Activity className="h-3.5 w-3.5" />
                            Last updated: {new Date(lastUpdated).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Alerts & Advisory Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Alerts Widget */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle>Active Alerts</CardTitle>
                      <Badge className="bg-[#c44536]">{visibleAlerts.length}</Badge>
                    </div>
                  </div>
                  <CardDescription className="mt-1">
                    Critical notifications for your farm
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {visibleAlerts.length === 0 ? (
                    <div className="text-center py-8 text-[#6b7669]">
                      <Bell className="h-10 w-10 mx-auto mb-2 opacity-40" />
                      <p className="text-[14px]">No active alerts</p>
                    </div>
                  ) : (
                    visibleAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className="p-3 rounded-lg border border-[#e8e6e1] bg-white space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Badge className={`${getSeverityColor(alert.severity)} text-[11px]`}>
                            {alert.severity.toUpperCase()}
                          </Badge>
                          <span className="text-[11px] text-[#6b7669]">{alert.time}</span>
                        </div>
                        <p className="text-[14px] text-[#2c3e2d]" style={{ fontWeight: 600 }}>
                          {alert.title}
                        </p>
                        <p className="text-[13px] text-[#6b7669] leading-relaxed">
                          {alert.message}
                        </p>
                        {alert.mutable && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleMuteAlert(alert.id)}
                            className="w-full text-[#6b7669] hover:text-[#2c3e2d] h-8"
                          >
                            Mute this alert
                          </Button>
                        )}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Advisory Widget */}
              <Card>
                <CardHeader>
                  <CardTitle>Farm Advisory</CardTitle>
                  <CardDescription className="mt-1">
                    Recommended actions based on current conditions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="p-3 rounded-lg border border-[#4a7c59]/20 bg-[#4a7c59]/5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#4a7c59]/20 flex items-center justify-center shrink-0">
                        <CloudRain className="h-5 w-5 text-[#4a7c59]" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[14px] text-[#2c3e2d] mb-1" style={{ fontWeight: 600 }}>
                          Irrigation Advisory
                        </p>
                        <p className="text-[13px] text-[#6b7669] leading-relaxed">
                          Low rainfall expected. Recommend drip irrigation for next 5 days.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg border border-[#6b8e5f]/20 bg-[#6b8e5f]/5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#6b8e5f]/20 flex items-center justify-center shrink-0">
                        <Leaf className="h-5 w-5 text-[#6b8e5f]" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[14px] text-[#2c3e2d] mb-1" style={{ fontWeight: 600 }}>
                          Crop Health
                        </p>
                        <p className="text-[13px] text-[#6b7669] leading-relaxed">
                          Nitrogen levels optimal. Consider potassium supplementation in 2 weeks.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg border border-[#e8b449]/20 bg-[#e8b449]/5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#e8b449]/20 flex items-center justify-center shrink-0">
                        <AlertTriangle className="h-5 w-5 text-[#e8b449]" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[14px] text-[#2c3e2d] mb-1" style={{ fontWeight: 600 }}>
                          Pest Management
                        </p>
                        <p className="text-[13px] text-[#6b7669] leading-relaxed">
                          Monitor for aphids. Apply neem-based organic pesticide if detected.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg border border-[#8b9d83]/20 bg-[#8b9d83]/5">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#8b9d83]/20 flex items-center justify-center shrink-0">
                        <TrendingUp className="h-5 w-5 text-[#8b9d83]" />
                      </div>
                      <div className="flex-1">
                        <p className="text-[14px] text-[#2c3e2d] mb-1" style={{ fontWeight: 600 }}>
                          Market Insights
                        </p>
                        <p className="text-[13px] text-[#6b7669] leading-relaxed">
                          Current market price trending upward. Plan harvest in 3-4 weeks.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-50">
        <nav className="flex justify-around items-center py-3 px-2">
          <Button 
            variant="ghost" 
            size="sm"
            className="flex-col h-auto py-2 text-[#4a7c59]"
            onClick={() => onNavigate('dashboard')}
          >
            <LayoutDashboard className="h-5 w-5 mb-1" />
            <span className="text-[11px]">Dashboard</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className="flex-col h-auto py-2 text-[#6b7669]"
            onClick={() => onNavigate('my-land')}
          >
            <MapPin className="h-5 w-5 mb-1" />
            <span className="text-[11px]">My Land</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className="flex-col h-auto py-2 text-[#6b7669]"
            onClick={() => onNavigate('profile')}
          >
            <User className="h-5 w-5 mb-1" />
            <span className="text-[11px]">Profile</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className="flex-col h-auto py-2 text-[#6b7669]"
            onClick={() => onNavigate('settings')}
          >
            <Settings className="h-5 w-5 mb-1" />
            <span className="text-[11px]">Settings</span>
          </Button>
        </nav>
      </div>
    </div>
  );
}