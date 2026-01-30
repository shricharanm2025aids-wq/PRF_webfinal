import React, { useState, useEffect } from 'react';
import { AppHeader } from './AppHeader';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { ArrowLeft, Edit, Save, X, AlertCircle, CheckCircle, User as UserIcon } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import type { PersonalDetails } from './PersonalDetailsPage';

interface ProfilePageProps {
  onBack: () => void;
  initialData: PersonalDetails & { username: string };
  onUpdate: (details: PersonalDetails) => void;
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

export function ProfilePage({ onBack, initialData, onUpdate }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(initialData);
  const [originalData, setOriginalData] = useState(initialData);
  const [errors, setErrors] = useState<Partial<Record<keyof PersonalDetails, string>>>({});
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [cities, setCities] = useState<string[]>(CITIES_BY_STATE[initialData.state] || []);
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleString());

  // Auto-save effect
  useEffect(() => {
    if (isEditing) {
      setSaveStatus('saving');
      const timer = setTimeout(() => {
        localStorage.setItem('prf_profile_data', JSON.stringify(formData));
        setSaveStatus('idle');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [formData, isEditing]);

  useEffect(() => {
    if (formData.state && CITIES_BY_STATE[formData.state]) {
      setCities(CITIES_BY_STATE[formData.state]);
    }
  }, [formData.state]);

  const validateField = (field: keyof PersonalDetails, value: string): string => {
    switch (field) {
      case 'name':
        if (!value.trim()) return 'Name is required';
        if (value.length < 2) return 'Name must be at least 2 characters';
        return '';
      case 'age':
        if (!value) return 'Age is required';
        const age = parseInt(value);
        if (isNaN(age) || age < 18 || age > 100) return 'Age must be between 18 and 100';
        return '';
      case 'surveyNumber':
        if (!value.trim()) return 'Survey number is required';
        return '';
      case 'address':
        if (!value.trim()) return 'Address is required';
        if (value.length < 10) return 'Please provide a complete address';
        return '';
      default:
        return '';
    }
  };

  const handleFieldChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof PersonalDetails]) {
      setErrors(prev => ({ ...prev, [field]: validateField(field as keyof PersonalDetails, value) }));
    }

    if (field === 'state') {
      const stateCities = CITIES_BY_STATE[value] || [];
      setCities(stateCities);
      if (!stateCities.includes(formData.city)) {
        setFormData(prev => ({ ...prev, city: stateCities[0] || '' }));
      }
    }
  };

  const handleSave = () => {
    const newErrors: Partial<Record<keyof PersonalDetails, string>> = {};
    (['name', 'age', 'surveyNumber', 'address'] as const).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      setSaveStatus('saving');
      setTimeout(() => {
        const updatedDetails: PersonalDetails = {
          name: formData.name,
          age: formData.age,
          gender: formData.gender,
          state: formData.state,
          city: formData.city,
          surveyNumber: formData.surveyNumber,
          address: formData.address,
        };
        
        setOriginalData(formData);
        setLastUpdated(new Date().toLocaleString());
        localStorage.setItem('prf_profile_data', JSON.stringify(formData));
        
        // Call parent update handler to sync with Dashboard
        onUpdate(updatedDetails);
        
        setSaveStatus('saved');
        setIsEditing(false);
        setTimeout(() => setSaveStatus('idle'), 2000);
      }, 500);
    }
  };

  const handleCancel = () => {
    setFormData(originalData);
    setErrors({});
    setIsEditing(false);
    setSaveStatus('idle');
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#4a7c59] to-[#6b8e5f] flex items-center justify-center">
                <UserIcon className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-[28px] text-[#2c3e2d] tracking-tight" style={{ fontWeight: 600 }}>
                  {formData.name || 'Your Profile'}
                </h1>
                <p className="text-[14px] text-[#6b7669]">@{formData.username}</p>
              </div>
            </div>
            {!isEditing ? (
              <Button 
                onClick={() => setIsEditing(true)}
                className="bg-[#4a7c59] hover:bg-[#3d6849] text-white"
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button 
                  onClick={handleCancel}
                  variant="outline"
                  className="border-[#6b7669] text-[#6b7669]"
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave}
                  className="bg-[#4a7c59] hover:bg-[#3d6849] text-white"
                >
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            )}
          </div>

          {/* Status Messages */}
          {saveStatus === 'saved' && (
            <Alert className="bg-[#4a7c59]/10 border-[#4a7c59] text-[#4a7c59]">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>Profile updated successfully!</AlertDescription>
            </Alert>
          )}
          {saveStatus === 'error' && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Failed to save changes. Please try again.</AlertDescription>
            </Alert>
          )}

          {/* Profile Information */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription className="mt-1">
                    Manage your personal details and farm information
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-[#6b7669]">
                  Last updated: {lastUpdated}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  {isEditing ? (
                    <>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        className={`h-11 ${errors.name ? 'border-[#c44536]' : ''}`}
                      />
                      {errors.name && (
                        <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.name}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-[15px] text-[#2c3e2d] py-2">{formData.name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <p className="text-[15px] text-[#6b7669] py-2">@{formData.username}</p>
                  <p className="text-[12px] text-[#8b9d83]">Username cannot be changed</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  {isEditing ? (
                    <>
                      <Input
                        id="age"
                        type="number"
                        value={formData.age}
                        onChange={(e) => handleFieldChange('age', e.target.value)}
                        className={`h-11 ${errors.age ? 'border-[#c44536]' : ''}`}
                      />
                      {errors.age && (
                        <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.age}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-[15px] text-[#2c3e2d] py-2">{formData.age} years</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  {isEditing ? (
                    <Select value={formData.gender} onValueChange={(value) => handleFieldChange('gender', value)}>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-[15px] text-[#2c3e2d] py-2 capitalize">{formData.gender}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  {isEditing ? (
                    <Select value={formData.state} onValueChange={(value) => handleFieldChange('state', value)}>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {INDIAN_STATES.map(state => (
                          <SelectItem key={state} value={state}>{state}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-[15px] text-[#2c3e2d] py-2">{formData.state}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  {isEditing ? (
                    <Select value={formData.city} onValueChange={(value) => handleFieldChange('city', value)}>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map(city => (
                          <SelectItem key={city} value={city}>{city}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-[15px] text-[#2c3e2d] py-2">{formData.city}</p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="surveyNumber">Survey Number of Land</Label>
                  {isEditing ? (
                    <>
                      <Input
                        id="surveyNumber"
                        value={formData.surveyNumber}
                        onChange={(e) => handleFieldChange('surveyNumber', e.target.value)}
                        className={`h-11 ${errors.surveyNumber ? 'border-[#c44536]' : ''}`}
                      />
                      {errors.surveyNumber && (
                        <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.surveyNumber}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-[15px] text-[#2c3e2d] py-2">{formData.surveyNumber}</p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="address">Complete Address</Label>
                  {isEditing ? (
                    <>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleFieldChange('address', e.target.value)}
                        rows={3}
                        className={`resize-none ${errors.address ? 'border-[#c44536]' : ''}`}
                      />
                      {errors.address && (
                        <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          {errors.address}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-[15px] text-[#2c3e2d] py-2 leading-relaxed">{formData.address}</p>
                  )}
                </div>
              </div>

              {isEditing && saveStatus === 'saving' && (
                <div className="mt-6 pt-6 border-t">
                  <p className="text-[13px] text-[#6b7669] text-center">Auto-saving changes...</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}