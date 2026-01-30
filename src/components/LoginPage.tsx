import React, { useState } from 'react';
import { AuthHeader } from './AuthHeader';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';

interface LoginPageProps {
  onBack: () => void;
  onLogin: (phoneNumber: string, password: string, rememberMe: boolean) => void;
  onForgotPassword: () => void;
}

export function LoginPage({ onBack, onLogin, onForgotPassword }: LoginPageProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ phoneNumber?: string; password?: string; general?: string }>({});
  const [touched, setTouched] = useState<{ phoneNumber?: boolean; password?: boolean }>({});

  const validatePhoneNumber = (value: string) => {
    if (!value.trim()) return 'Phone number is required';
    if (!/^[0-9]{10}$/.test(value.trim())) return 'Please enter a valid 10-digit phone number';
    return '';
  };

  const validatePassword = (value: string) => {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    return '';
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPhoneNumber(value);
    if (touched.phoneNumber) {
      const error = validatePhoneNumber(value);
      setErrors(prev => ({ ...prev, phoneNumber: error }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    if (touched.password) {
      const error = validatePassword(value);
      setErrors(prev => ({ ...prev, password: error }));
    }
  };

  const handleBlur = (field: 'phoneNumber' | 'password') => {
    setTouched(prev => ({ ...prev, [field]: true }));
    if (field === 'phoneNumber') {
      const error = validatePhoneNumber(phoneNumber);
      setErrors(prev => ({ ...prev, phoneNumber: error }));
    } else {
      const error = validatePassword(password);
      setErrors(prev => ({ ...prev, password: error }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const phoneNumberError = validatePhoneNumber(phoneNumber);
    const passwordError = validatePassword(password);
    
    setTouched({ phoneNumber: true, password: true });
    setErrors({ phoneNumber: phoneNumberError, password: passwordError });
    
    if (!phoneNumberError && !passwordError) {
      onLogin(phoneNumber, password, rememberMe);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf9f7] via-[#f5f4f0] to-[#e8e6e1] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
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
            title="Welcome Back"
            subtitle="Sign in to access your farm management dashboard"
          />

          <form onSubmit={handleSubmit} className="space-y-5 pt-2">
            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                type="tel"
                placeholder="Enter your 10-digit phone number"
                value={phoneNumber}
                onChange={handlePhoneNumberChange}
                onBlur={() => handleBlur('phoneNumber')}
                maxLength={10}
                className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                  errors.phoneNumber && touched.phoneNumber ? 'border-[#c44536] focus:border-[#c44536]' : ''
                }`}
              />
              {errors.phoneNumber && touched.phoneNumber && (
                <p className="text-[13px] text-[#c44536] flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={handlePasswordChange}
                onBlur={() => handleBlur('password')}
                className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                  errors.password && touched.password ? 'border-[#c44536] focus:border-[#c44536]' : ''
                }`}
              />
              {errors.password && touched.password && (
                <p className="text-[13px] text-[#c44536] flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="remember" 
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  className="border-[#8b9d83] data-[state=checked]:bg-[#4a7c59] data-[state=checked]:border-[#4a7c59]"
                />
                <label
                  htmlFor="remember"
                  className="text-[14px] text-[#2c3e2d] cursor-pointer select-none"
                >
                  Remember me
                </label>
              </div>

              <button
                type="button"
                onClick={onForgotPassword}
                className="text-[14px] text-[#4a7c59] hover:text-[#3d6849] transition-colors"
              >
                Forgot Password?
              </button>
            </div>

            {errors.general && (
              <Alert variant="destructive" className="bg-[#c44536]/10 border-[#c44536] text-[#c44536]">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.general}</AlertDescription>
              </Alert>
            )}

            <Button 
              type="submit"
              className="w-full h-12 bg-[#4a7c59] hover:bg-[#3d6849] text-white rounded-xl transition-all mt-6"
              size="lg"
            >
              Sign In
            </Button>
          </form>

          <div className="pt-2 text-center">
            <p className="text-[13px] text-[#6b7669]">
              Your session will automatically timeout after 30 minutes of inactivity
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}