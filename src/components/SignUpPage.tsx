import React, { useState } from 'react';
import { AuthHeader } from './AuthHeader';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ArrowLeft, AlertCircle, Check, X } from 'lucide-react';

interface SignUpPageProps {
  onBack: () => void;
  onContinue: (phoneNumber: string, password: string) => void;
}

export function SignUpPage({ onBack, onContinue }: SignUpPageProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ phoneNumber?: string; password?: string; confirmPassword?: string }>({});
  const [touched, setTouched] = useState<{ phoneNumber?: boolean; password?: boolean; confirmPassword?: boolean }>({});

  const passwordRequirements = [
    { test: (p: string) => p.length >= 8, label: 'At least 8 characters' },
    { test: (p: string) => /[A-Z]/.test(p), label: 'One uppercase letter' },
    { test: (p: string) => /[a-z]/.test(p), label: 'One lowercase letter' },
    { test: (p: string) => /[0-9]/.test(p), label: 'One number' },
  ];

  const validatePhoneNumber = (value: string) => {
    if (!value.trim()) return 'Phone number is required';
    if (!/^[0-9]{10}$/.test(value.trim())) return 'Please enter a valid 10-digit phone number';
    return '';
  };

  const validatePassword = (value: string) => {
    if (!value) return 'Password is required';
    const failedRequirements = passwordRequirements.filter(req => !req.test(value));
    if (failedRequirements.length > 0) return 'Password does not meet requirements';
    return '';
  };

  const validateConfirmPassword = (value: string) => {
    if (!value) return 'Please confirm your password';
    if (value !== password) return 'Passwords do not match';
    return '';
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, ''); // Only allow digits
    setPhoneNumber(value);
    if (touched.phoneNumber) {
      setErrors(prev => ({ ...prev, phoneNumber: validatePhoneNumber(value) }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    if (touched.password) {
      setErrors(prev => ({ ...prev, password: validatePassword(value) }));
    }
    if (touched.confirmPassword && confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: value !== confirmPassword ? 'Passwords do not match' : '' }));
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setConfirmPassword(value);
    if (touched.confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: validateConfirmPassword(value) }));
    }
  };

  const handleBlur = (field: 'phoneNumber' | 'password' | 'confirmPassword') => {
    setTouched(prev => ({ ...prev, [field]: true }));
    if (field === 'phoneNumber') {
      setErrors(prev => ({ ...prev, phoneNumber: validatePhoneNumber(phoneNumber) }));
    } else if (field === 'password') {
      setErrors(prev => ({ ...prev, password: validatePassword(password) }));
    } else {
      setErrors(prev => ({ ...prev, confirmPassword: validateConfirmPassword(confirmPassword) }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const phoneNumberError = validatePhoneNumber(phoneNumber);
    const passwordError = validatePassword(password);
    const confirmPasswordError = validateConfirmPassword(confirmPassword);
    
    setTouched({ phoneNumber: true, password: true, confirmPassword: true });
    setErrors({ phoneNumber: phoneNumberError, password: passwordError, confirmPassword: confirmPasswordError });
    
    if (!phoneNumberError && !passwordError && !confirmPasswordError) {
      onContinue(phoneNumber, password);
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
            title="Create Your Account"
            subtitle="Join PRF Technology to start managing your farm with precision agriculture"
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
                placeholder="Create a strong password"
                value={password}
                onChange={handlePasswordChange}
                onBlur={() => handleBlur('password')}
                className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                  errors.password && touched.password ? 'border-[#c44536] focus:border-[#c44536]' : ''
                }`}
              />
              {touched.password && (
                <div className="mt-3 space-y-2 p-3 bg-[#f5f4f0] rounded-lg">
                  <p className="text-[12px] text-[#6b7669] mb-2">Password must contain:</p>
                  {passwordRequirements.map((req, index) => {
                    const passes = req.test(password);
                    return (
                      <div key={index} className="flex items-center gap-2 text-[13px]">
                        {passes ? (
                          <Check className="h-3.5 w-3.5 text-[#4a7c59]" />
                        ) : (
                          <X className="h-3.5 w-3.5 text-[#c44536]" />
                        )}
                        <span className={passes ? 'text-[#4a7c59]' : 'text-[#6b7669]'}>
                          {req.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                onBlur={() => handleBlur('confirmPassword')}
                className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                  errors.confirmPassword && touched.confirmPassword ? 'border-[#c44536] focus:border-[#c44536]' : ''
                }`}
              />
              {errors.confirmPassword && touched.confirmPassword && (
                <p className="text-[13px] text-[#c44536] flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <Button 
              type="submit"
              className="w-full h-12 bg-[#4a7c59] hover:bg-[#3d6849] text-white rounded-xl transition-all mt-6"
              size="lg"
            >
              Continue to Personal Details
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}