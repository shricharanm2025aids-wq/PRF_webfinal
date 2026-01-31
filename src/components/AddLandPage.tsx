import React, { useState } from 'react';
import { AppHeader } from './AppHeader';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { AlertCircle, ArrowLeft, Save } from 'lucide-react';
import type { LandData } from '../App';

interface AddLandPageProps {
  onBack: () => void;
  onSave: (landData: Omit<LandData, 'id'>) => void;
  username: string;
}

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'
];

const CITIES_BY_STATE: Record<string, string[]> = {
  'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur'],
  'Karnataka': ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Belagavi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
  'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar'],
  'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar'],
};

export function AddLandPage({ onBack, onSave, username }: AddLandPageProps) {
  const [formData, setFormData] = useState({
    state: '',
    city: '',
    surveyNumber: '',
    address: '',
    latitude: '',
    longitude: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [cities, setCities] = useState<string[]>([]);

  const handleStateChange = (value: string) => {
    setFormData(prev => ({ ...prev, state: value, city: '' }));
    setCities(CITIES_BY_STATE[value] || []);
    setTouched(prev => ({ ...prev, state: true }));
    validateField('state', value);
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
      validateField(field, value);
    }
  };

  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field, formData[field as keyof typeof formData]);
  };

  const validateField = (field: string, value: string): string => {
    let error = '';

    switch (field) {
      case 'state':
        if (!value) error = 'State is required';
        break;
      case 'city':
        if (!value) error = 'City is required';
        break;
      case 'surveyNumber':
        if (!value) {
          error = 'Survey number is required';
        } else if (!/^[0-9\/A-Za-z-]+$/.test(value)) {
          error = 'Invalid survey number format';
        }
        break;
      case 'latitude':
        if (value && (isNaN(parseFloat(value)) || parseFloat(value) < -90 || parseFloat(value) > 90)) {
          error = 'Latitude must be between -90 and 90';
        }
        break;
      case 'longitude':
        if (value && (isNaN(parseFloat(value)) || parseFloat(value) < -180 || parseFloat(value) > 180)) {
          error = 'Longitude must be between -180 and 180';
        }
        break;
    }

    setErrors(prev => ({ ...prev, [field]: error }));
    return error;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const newErrors: Record<string, string> = {};
    ['state', 'city', 'surveyNumber', 'latitude', 'longitude'].forEach(field => {
      const error = validateField(field, formData[field as keyof typeof formData]);
      if (error) newErrors[field] = error;
    });

    setErrors(newErrors);
    setTouched({ state: true, city: true, surveyNumber: true, address: true, latitude: true, longitude: true });

    if (Object.keys(newErrors).length === 0) {
      const dataToSave: any = {
        state: formData.state,
        city: formData.city,
        surveyNumber: formData.surveyNumber,
        address: formData.address
      };
      
      // Only include coordinates if they have values
      if (formData.latitude) {
        dataToSave.latitude = parseFloat(formData.latitude);
      }
      if (formData.longitude) {
        dataToSave.longitude = parseFloat(formData.longitude);
      }
      
      onSave(dataToSave);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf9f7] via-[#f5f4f0] to-[#e8e6e1] flex flex-col">
      <AppHeader username={username} />

      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-3xl mx-auto space-y-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-[#6b7669] hover:text-[#2c3e2d] hover:bg-transparent -ml-2"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to My Land
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="text-[#2c3e2d]" style={{ fontSize: '24px' }}>
                Add New Land
              </CardTitle>
              <CardDescription>
                Register a new land parcel to your account
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* State */}
                  <div className="space-y-2">
                    <Label htmlFor="state">State *</Label>
                    <Select value={formData.state} onValueChange={handleStateChange}>
                      <SelectTrigger 
                        className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                          errors.state && touched.state ? 'border-[#c44536] focus:border-[#c44536]' : ''
                        }`}
                      >
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDIAN_STATES.map(state => (
                          <SelectItem key={state} value={state}>
                            {state}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.state && touched.state && (
                      <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.state}
                      </p>
                    )}
                  </div>

                  {/* City */}
                  <div className="space-y-2">
                    <Label htmlFor="city">City / District *</Label>
                    <Select 
                      value={formData.city} 
                      onValueChange={(value) => {
                        handleFieldChange('city', value);
                        setTouched(prev => ({ ...prev, city: true }));
                      }}
                      disabled={!formData.state}
                    >
                      <SelectTrigger 
                        className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                          errors.city && touched.city ? 'border-[#c44536] focus:border-[#c44536]' : ''
                        }`}
                      >
                        <SelectValue placeholder={!formData.state ? "Select state first" : "Select city"} />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map(city => (
                          <SelectItem key={city} value={city}>
                            {city}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.city && touched.city && (
                      <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.city}
                      </p>
                    )}
                  </div>
                </div>

                {/* Survey Number */}
                <div className="space-y-2">
                  <Label htmlFor="surveyNumber">Survey Number of Land *</Label>
                  <Input
                    id="surveyNumber"
                    type="text"
                    placeholder="e.g., 123/4A"
                    value={formData.surveyNumber}
                    onChange={(e) => handleFieldChange('surveyNumber', e.target.value)}
                    onBlur={() => handleBlur('surveyNumber')}
                    className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                      errors.surveyNumber && touched.surveyNumber ? 'border-[#c44536] focus:border-[#c44536]' : ''
                    }`}
                  />
                  {errors.surveyNumber && touched.surveyNumber && (
                    <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.surveyNumber}
                    </p>
                  )}
                </div>

                {/* Latitude and Longitude */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude (Optional)</Label>
                    <Input
                      id="latitude"
                      type="text"
                      placeholder="e.g., 12.9716"
                      value={formData.latitude}
                      onChange={(e) => handleFieldChange('latitude', e.target.value)}
                      onBlur={() => handleBlur('latitude')}
                      className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                        errors.latitude && touched.latitude ? 'border-[#c44536] focus:border-[#c44536]' : ''
                      }`}
                    />
                    {errors.latitude && touched.latitude && (
                      <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.latitude}
                      </p>
                    )}
                    <p className="text-[11px] text-[#6b7669]">Range: -90 to 90</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude (Optional)</Label>
                    <Input
                      id="longitude"
                      type="text"
                      placeholder="e.g., 77.5946"
                      value={formData.longitude}
                      onChange={(e) => handleFieldChange('longitude', e.target.value)}
                      onBlur={() => handleBlur('longitude')}
                      className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                        errors.longitude && touched.longitude ? 'border-[#c44536] focus:border-[#c44536]' : ''
                      }`}
                    />
                    {errors.longitude && touched.longitude && (
                      <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.longitude}
                      </p>
                    )}
                    <p className="text-[11px] text-[#6b7669]">Range: -180 to 180</p>
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2">
                  <Label htmlFor="address">Full Address (Optional)</Label>
                  <Textarea
                    id="address"
                    placeholder="Village, Taluka, District details"
                    rows={3}
                    value={formData.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    className="bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all resize-none"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onBack}
                    className="flex-1 h-12 border-[#e8e6e1] text-[#6b7669] hover:bg-[#f5f4f0]"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 h-12 bg-[#4a7c59] hover:bg-[#3d6849] text-white"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Save Land
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
