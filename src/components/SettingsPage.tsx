import React, { useState } from 'react';
import { AppHeader } from './AppHeader';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { ArrowLeft, Bell, Smartphone, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';

interface SettingsPageProps {
  onBack: () => void;
}

export function SettingsPage({ onBack }: SettingsPageProps) {
  const [settings, setSettings] = useState({
    appNotifications: true,
    smsAlerts: true,
    criticalAlertsOnly: false,
    weatherUpdates: true,
    cropHealthAlerts: true,
    pestAlerts: true,
    irrigationReminders: true,
    advisoryUpdates: true,
    marketPrices: false,
  });

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');

  const handleToggle = (key: keyof typeof settings) => {
    setSettings(prev => {
      const newSettings = { ...prev, [key]: !prev[key] };
      
      // If enabling critical alerts only, disable all non-critical notifications
      if (key === 'criticalAlertsOnly' && !prev.criticalAlertsOnly) {
        return {
          ...newSettings,
          weatherUpdates: false,
          irrigationReminders: false,
          advisoryUpdates: false,
          marketPrices: false,
        };
      }
      
      // If disabling critical alerts only and enabling a non-critical alert
      if (prev.criticalAlertsOnly && ['weatherUpdates', 'irrigationReminders', 'advisoryUpdates', 'marketPrices'].includes(key)) {
        return {
          ...newSettings,
          criticalAlertsOnly: false,
        };
      }
      
      return newSettings;
    });
    
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const handleSaveSettings = () => {
    localStorage.setItem('prf_settings', JSON.stringify(settings));
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  return (
    <div className="min-h-screen bg-[#faf9f7]">
      <AppHeader onNotificationClick={() => {}} onProfileClick={() => {}} />

      <div className="max-w-4xl mx-auto p-6 lg:p-8">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6 -ml-2 text-[#6b7669] hover:text-[#2c3e2d] hover:bg-transparent"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-[28px] text-[#2c3e2d] tracking-tight" style={{ fontWeight: 600 }}>
              Settings & Notifications
            </h1>
            <p className="text-[15px] text-[#6b7669] mt-1">
              Manage your notification preferences and app settings
            </p>
          </div>

          {/* Status Message */}
          {saveStatus === 'saved' && (
            <Alert className="bg-[#4a7c59]/10 border-[#4a7c59] text-[#4a7c59]">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>Settings saved successfully!</AlertDescription>
            </Alert>
          )}

          {/* General Notifications */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-[#4a7c59]" />
                <div>
                  <CardTitle>General Notifications</CardTitle>
                  <CardDescription className="mt-1">
                    Control how you receive notifications
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="app-notifications" className="text-[15px]">
                    App Notifications
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    Receive push notifications in the app
                  </p>
                </div>
                <Switch
                  id="app-notifications"
                  checked={settings.appNotifications}
                  onCheckedChange={() => handleToggle('appNotifications')}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="sms-alerts" className="text-[15px] flex items-center gap-2">
                    SMS Alerts
                    <Smartphone className="h-4 w-4 text-[#6b7669]" />
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    Receive critical alerts via SMS
                  </p>
                </div>
                <Switch
                  id="sms-alerts"
                  checked={settings.smsAlerts}
                  onCheckedChange={() => handleToggle('smsAlerts')}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="critical-only" className="text-[15px] flex items-center gap-2">
                    Critical Alerts Only
                    <AlertTriangle className="h-4 w-4 text-[#e8b449]" />
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    Mute all non-critical notifications
                  </p>
                </div>
                <Switch
                  id="critical-only"
                  checked={settings.criticalAlertsOnly}
                  onCheckedChange={() => handleToggle('criticalAlertsOnly')}
                />
              </div>

              {settings.criticalAlertsOnly && (
                <Alert className="bg-[#e8b449]/10 border-[#e8b449] text-[#2c3e2d]">
                  <Info className="h-4 w-4 text-[#e8b449]" />
                  <AlertDescription className="text-[13px]">
                    Only high-priority alerts like drought warnings, severe pest threats, and critical weather events will be shown.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Alert Categories */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-[#4a7c59]" />
                <div>
                  <CardTitle>Alert Categories</CardTitle>
                  <CardDescription className="mt-1">
                    Choose which types of alerts you want to receive
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="weather-updates" className="text-[15px]">
                    Weather Updates
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    Daily weather forecasts and warnings
                  </p>
                </div>
                <Switch
                  id="weather-updates"
                  checked={settings.weatherUpdates}
                  onCheckedChange={() => handleToggle('weatherUpdates')}
                  disabled={settings.criticalAlertsOnly}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="crop-health" className="text-[15px]">
                    Crop Health Alerts
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    NDVI changes and crop stress indicators
                  </p>
                </div>
                <Switch
                  id="crop-health"
                  checked={settings.cropHealthAlerts}
                  onCheckedChange={() => handleToggle('cropHealthAlerts')}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="pest-alerts" className="text-[15px]">
                    Pest & Disease Alerts
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    Pest outbreak warnings and treatment advice
                  </p>
                </div>
                <Switch
                  id="pest-alerts"
                  checked={settings.pestAlerts}
                  onCheckedChange={() => handleToggle('pestAlerts')}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="irrigation-reminders" className="text-[15px]">
                    Irrigation Reminders
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    Smart irrigation scheduling based on soil moisture
                  </p>
                </div>
                <Switch
                  id="irrigation-reminders"
                  checked={settings.irrigationReminders}
                  onCheckedChange={() => handleToggle('irrigationReminders')}
                  disabled={settings.criticalAlertsOnly}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="advisory-updates" className="text-[15px]">
                    Advisory Updates
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    Farming best practices and seasonal advice
                  </p>
                </div>
                <Switch
                  id="advisory-updates"
                  checked={settings.advisoryUpdates}
                  onCheckedChange={() => handleToggle('advisoryUpdates')}
                  disabled={settings.criticalAlertsOnly}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="market-prices" className="text-[15px]">
                    Market Price Updates
                  </Label>
                  <p className="text-[13px] text-[#6b7669]">
                    Commodity prices and market trends
                  </p>
                </div>
                <Switch
                  id="market-prices"
                  checked={settings.marketPrices}
                  onCheckedChange={() => handleToggle('marketPrices')}
                  disabled={settings.criticalAlertsOnly}
                />
              </div>
            </CardContent>
          </Card>

          {/* Information Card */}
          <Card className="border-[#4a7c59]/20 bg-gradient-to-br from-white to-[#f5f4f0]">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <Info className="h-5 w-5 text-[#4a7c59] shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-[14px] text-[#2c3e2d]" style={{ fontWeight: 600 }}>
                    About Notification Settings
                  </p>
                  <p className="text-[13px] text-[#6b7669] leading-relaxed">
                    PRF Technology uses smart algorithms to send you timely notifications based on your farm's location, crop type, and weather conditions. Critical alerts like drought warnings and severe pest threats will always be delivered to ensure your farm's safety.
                  </p>
                  <p className="text-[13px] text-[#6b7669] leading-relaxed">
                    You can mute non-critical alerts at any time, but we recommend keeping important categories like crop health and pest alerts enabled for the best farming outcomes.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end pt-4">
            <Button 
              onClick={handleSaveSettings}
              className="bg-[#4a7c59] hover:bg-[#3d6849] text-white px-8"
              size="lg"
            >
              Save All Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
