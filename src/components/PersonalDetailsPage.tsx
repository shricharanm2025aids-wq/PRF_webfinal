import React, { useState, useEffect } from 'react';
import { AuthHeader } from './AuthHeader';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { AlertCircle, ArrowLeft } from 'lucide-react';

interface PersonalDetailsPageProps {
  onComplete: (details: PersonalDetails) => void;
  onBack: () => void;
}

export interface PersonalDetails {
  name: string;
  phoneNumber: string;
  age: string;
  gender: string;
  state: string;
  city: string;
  surveyNumber: string;
  address: string;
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

export function PersonalDetailsPage({ onComplete, onBack }: PersonalDetailsPageProps) {
  const [formData, setFormData] = useState<PersonalDetails>({
    name: '',
    phoneNumber: '',
    age: '',
    gender: '',
    state: '',
    city: '',
    surveyNumber: '',
    address: '',
  });
  
  const [errors, setErrors] = useState<Partial<Record<keyof PersonalDetails, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof PersonalDetails, boolean>>>({});
  const [cities, setCities] = useState<string[]>([]);

  // Auto-detect state (mock geolocation)
  useEffect(() => {
    if (!formData.state) {
      // Mock auto-detection
      setTimeout(() => {
        const detectedState = 'Maharashtra';
        setFormData(prev => ({ ...prev, state: detectedState }));
        setCities(CITIES_BY_STATE[detectedState] || []);
      }, 500);
    }
  }, []);

  const validateField = (field: keyof PersonalDetails, value: string): string => {
    switch (field) {
      case 'name':
        if (!value.trim()) return 'Name is required';
        if (value.length < 2) return 'Name must be at least 2 characters';
        if (!/^[a-zA-Z\s]+$/.test(value)) return 'Name can only contain letters';
        return '';
      case 'phoneNumber':
        if (!value.trim()) return 'Phone number is required';
        if (!/^[0-9]{10}$/.test(value.trim())) return 'Please enter a valid 10-digit phone number';
        return '';
      case 'age':
        if (!value) return 'Age is required';
        const age = parseInt(value);
        if (isNaN(age) || age < 18 || age > 100) return 'Age must be between 18 and 100';
        return '';
      case 'gender':
        if (!value) return 'Please select a gender';
        return '';
      case 'state':
        if (!value) return 'Please select a state';
        return '';
      case 'city':
        if (!value) return 'Please select a city';
        return '';
      case 'surveyNumber':
        if (!value.trim()) return 'Survey number is required';
        if (!/^[a-zA-Z0-9\/-]+$/.test(value)) return 'Invalid survey number format';
        return '';
      case 'address':
        if (!value.trim()) return 'Address is required';
        if (value.length < 10) return 'Please provide a complete address';
        return '';
      default:
        return '';
    }
  };

  const handleFieldChange = (field: keyof PersonalDetails, value: string) => {
    // Special handling for phone number - only allow digits
    if (field === 'phoneNumber') {
      value = value.replace(/\D/g, '');
    }
    
    setFormData(prev => ({ ...prev, [field]: value }));
    if (touched[field]) {
      setErrors(prev => ({ ...prev, [field]: validateField(field, value) }));
    }
    
    // Auto-fill city when state changes
    if (field === 'state') {
      const stateCities = CITIES_BY_STATE[value] || [];
      setCities(stateCities);
      if (stateCities.length > 0 && !formData.city) {
        setFormData(prev => ({ ...prev, city: stateCities[0] }));
      } else if (!stateCities.includes(formData.city)) {
        setFormData(prev => ({ ...prev, city: '' }));
      }
    }
  };

  const handleBlur = (field: keyof PersonalDetails) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    setErrors(prev => ({ ...prev, [field]: validateField(field, formData[field]) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Partial<Record<keyof PersonalDetails, string>> = {};
    Object.keys(formData).forEach((key) => {
      const field = key as keyof PersonalDetails;
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    const newTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key as keyof PersonalDetails] = true;
      return acc;
    }, {} as Partial<Record<keyof PersonalDetails, boolean>>);

    setTouched(newTouched);
    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      onComplete(formData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf9f7] via-[#f5f4f0] to-[#e8e6e1] flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-2 -ml-2 text-[#6b7669] hover:text-[#2c3e2d] hover:bg-transparent"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <AuthHeader 
            title="Complete Your Profile"
            subtitle="Help us personalize your experience with accurate farm information"
          />

          <form onSubmit={handleSubmit} className="space-y-5 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                    errors.name && touched.name ? 'border-[#c44536] focus:border-[#c44536]' : ''
                  }`}
                />
                {errors.name && touched.name && (
                  <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number *</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="Enter your 10-digit phone number"
                  value={formData.phoneNumber}
                  onChange={(e) => handleFieldChange('phoneNumber', e.target.value)}
                  onBlur={() => handleBlur('phoneNumber')}
                  maxLength={10}
                  className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                    errors.phoneNumber && touched.phoneNumber ? 'border-[#c44536] focus:border-[#c44536]' : ''
                  }`}
                />
                {errors.phoneNumber && touched.phoneNumber && (
                  <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.phoneNumber}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="Enter your age"
                  value={formData.age}
                  onChange={(e) => handleFieldChange('age', e.target.value)}
                  onBlur={() => handleBlur('age')}
                  className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                    errors.age && touched.age ? 'border-[#c44536] focus:border-[#c44536]' : ''
                  }`}
                />
                {errors.age && touched.age && (
                  <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.age}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender *</Label>
                <Select 
                  value={formData.gender} 
                  onValueChange={(value) => {
                    handleFieldChange('gender', value);
                    handleBlur('gender');
                  }}
                >
                  <SelectTrigger className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                    errors.gender && touched.gender ? 'border-[#c44536] focus:border-[#c44536]' : ''
                  }`}>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && touched.gender && (
                  <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.gender}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State *</Label>
                <Select 
                  value={formData.state} 
                  onValueChange={(value) => {
                    handleFieldChange('state', value);
                    handleBlur('state');
                  }}
                >
                  <SelectTrigger className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                    errors.state && touched.state ? 'border-[#c44536] focus:border-[#c44536]' : ''
                  }`}>
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {INDIAN_STATES.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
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

              <div className="space-y-2">
                <Label htmlFor="city">City *</Label>
                <Select 
                  value={formData.city} 
                  onValueChange={(value) => {
                    handleFieldChange('city', value);
                    handleBlur('city');
                  }}
                  disabled={cities.length === 0}
                >
                  <SelectTrigger className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                    errors.city && touched.city ? 'border-[#c44536] focus:border-[#c44536]' : ''
                  }`}>
                    <SelectValue placeholder={cities.length === 0 ? "Select state first" : "Select city"} />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Complete Address *</Label>
              <Textarea
                id="address"
                placeholder="Enter your complete address including village/town, district, and pincode"
                value={formData.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                onBlur={() => handleBlur('address')}
                rows={3}
                className={`bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all resize-none ${
                  errors.address && touched.address ? 'border-[#c44536] focus:border-[#c44536]' : ''
                }`}
              />
              {errors.address && touched.address && (
                <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.address}
                </p>
              )}
            </div>

            <div className="pt-4">
              <Button 
                type="submit"
                className="w-full h-12 bg-[#4a7c59] hover:bg-[#3d6849] text-white rounded-xl transition-all"
                size="lg"
              >
                Complete Registration
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}