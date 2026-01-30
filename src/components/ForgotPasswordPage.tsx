import React, { useState, useEffect } from 'react';
import { AuthHeader } from './AuthHeader';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ArrowLeft, AlertCircle, Check, X, Smartphone } from 'lucide-react';
import { InputOTP, InputOTPGroup, InputOTPSlot } from './ui/input-otp';
import { Alert, AlertDescription } from './ui/alert';

interface ForgotPasswordPageProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function ForgotPasswordPage({ onBack, onSuccess }: ForgotPasswordPageProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{ phoneNumber?: string; otp?: string; password?: string; confirmPassword?: string }>({});
  const [touched, setTouched] = useState<{ phoneNumber?: boolean; otp?: boolean; password?: boolean; confirmPassword?: boolean }>({});
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  // Mock OTP for demo - in production, this would be sent to user's registered contact
  const MOCK_OTP = '123456';

  useEffect(() => {
    if (step === 2 && timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [step, timer]);

  const passwordRequirements = [
    { test: (p: string) => p.length >= 8, label: 'At least 8 characters' },
    { test: (p: string) => /[A-Z]/.test(p), label: 'One uppercase letter' },
    { test: (p: string) => /[a-z]/.test(p), label: 'One lowercase letter' },
    { test: (p: string) => /[0-9]/.test(p), label: 'One number' },
  ];

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) {
      setErrors({ phoneNumber: 'Phone number is required' });
      setTouched({ phoneNumber: true });
      return;
    }
    if (!/^[0-9]{10}$/.test(phoneNumber.trim())) {
      setErrors({ phoneNumber: 'Please enter a valid 10-digit phone number' });
      setTouched({ phoneNumber: true });
      return;
    }
    setErrors({});
    setStep(2);
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 5000);
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== MOCK_OTP) {
      setErrors({ otp: 'Invalid OTP. Please try again.' });
      setTouched({ otp: true });
      return;
    }
    setErrors({});
    setStep(3);
  };

  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const failedReq = passwordRequirements.filter(req => !req.test(newPassword));
    if (failedReq.length > 0) {
      setErrors({ password: 'Password does not meet requirements' });
      setTouched({ password: true, confirmPassword: true });
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      setTouched({ password: true, confirmPassword: true });
      return;
    }
    
    setErrors({});
    onSuccess();
  };

  const handleResendOTP = () => {
    setTimer(60);
    setCanResend(false);
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 5000);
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
            title="Reset Your Password"
            subtitle={
              step === 1 ? "Enter your registered phone number to receive an OTP" :
              step === 2 ? "Enter the 6-digit OTP sent to your phone" :
              "Create a new strong password for your account"
            }
          />

          {/* Step Progress Indicator */}
          <div className="flex items-center justify-center gap-2 py-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[14px] transition-all ${
                  s === step 
                    ? 'bg-[#4a7c59] text-white' 
                    : s < step 
                    ? 'bg-[#4a7c59] text-white' 
                    : 'bg-[#e8e6e1] text-[#6b7669]'
                }`}>
                  {s < step ? <Check className="h-5 w-5" /> : s}
                </div>
                {s < 3 && (
                  <div className={`w-16 h-1 mx-1 ${s < step ? 'bg-[#4a7c59]' : 'bg-[#e8e6e1]'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Enter Phone Number */}
          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-5 pt-2">
              <div className="space-y-2">
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="Enter your 10-digit phone number"
                  value={phoneNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    setPhoneNumber(value);
                    if (touched.phoneNumber) {
                      if (!value.trim()) {
                        setErrors(prev => ({ ...prev, phoneNumber: 'Phone number is required' }));
                      } else if (!/^[0-9]{10}$/.test(value.trim())) {
                        setErrors(prev => ({ ...prev, phoneNumber: 'Please enter a valid 10-digit phone number' }));
                      } else {
                        setErrors(prev => ({ ...prev, phoneNumber: '' }));
                      }
                    }
                  }}
                  onBlur={() => setTouched(prev => ({ ...prev, phoneNumber: true }))}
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

              <Alert className="bg-[#4a7c59]/10 border-[#4a7c59]/30">
                <Smartphone className="h-4 w-4 text-[#4a7c59]" />
                <AlertDescription className="text-[13px] text-[#2c3e2d]">
                  A 6-digit OTP will be sent to your registered phone number
                </AlertDescription>
              </Alert>

              <Button 
                type="submit"
                className="w-full h-12 bg-[#4a7c59] hover:bg-[#3d6849] text-white rounded-xl transition-all"
                size="lg"
              >
                Send OTP
              </Button>
            </form>
          )}

          {/* Step 2: Verify OTP */}
          {step === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-5 pt-2">
              {showSuccessMessage && (
                <Alert className="bg-[#4a7c59]/10 border-[#4a7c59]">
                  <Check className="h-4 w-4 text-[#4a7c59]" />
                  <AlertDescription className="text-[#4a7c59]">
                    OTP sent successfully to ******{phoneNumber.slice(-4)}
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="otp" className="text-center block">Enter OTP</Label>
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={(value) => {
                      setOtp(value);
                      setErrors(prev => ({ ...prev, otp: '' }));
                    }}
                    className="gap-2"
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} className="h-14 w-12 text-[18px] border-2 border-[#e8e6e1] focus:border-[#4a7c59]" />
                      <InputOTPSlot index={1} className="h-14 w-12 text-[18px] border-2 border-[#e8e6e1] focus:border-[#4a7c59]" />
                      <InputOTPSlot index={2} className="h-14 w-12 text-[18px] border-2 border-[#e8e6e1] focus:border-[#4a7c59]" />
                      <InputOTPSlot index={3} className="h-14 w-12 text-[18px] border-2 border-[#e8e6e1] focus:border-[#4a7c59]" />
                      <InputOTPSlot index={4} className="h-14 w-12 text-[18px] border-2 border-[#e8e6e1] focus:border-[#4a7c59]" />
                      <InputOTPSlot index={5} className="h-14 w-12 text-[18px] border-2 border-[#e8e6e1] focus:border-[#4a7c59]" />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                {errors.otp && touched.otp && (
                  <p className="text-[13px] text-[#c44536] flex items-center justify-center gap-1 mt-2">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.otp}
                  </p>
                )}
              </div>

              <div className="text-center space-y-2">
                <p className="text-[13px] text-[#6b7669]">
                  {canResend ? (
                    <button
                      type="button"
                      onClick={handleResendOTP}
                      className="text-[#4a7c59] hover:text-[#3d6849] transition-colors"
                    >
                      Resend OTP
                    </button>
                  ) : (
                    <>Resend OTP in <span className="text-[#4a7c59]">{timer}s</span></>
                  )}
                </p>
                <p className="text-[11px] text-[#8b9d83]">
                  Demo OTP: 123456
                </p>
              </div>

              <Button 
                type="submit"
                disabled={otp.length !== 6}
                className="w-full h-12 bg-[#4a7c59] hover:bg-[#3d6849] text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                size="lg"
              >
                Verify OTP
              </Button>
            </form>
          )}

          {/* Step 3: Set New Password */}
          {step === 3 && (
            <form onSubmit={handleStep3Submit} className="space-y-5 pt-2">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  placeholder="Create a strong password"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (touched.password) {
                      const failedReq = passwordRequirements.filter(req => !req.test(e.target.value));
                      setErrors(prev => ({ ...prev, password: failedReq.length > 0 ? 'Password does not meet requirements' : '' }));
                    }
                  }}
                  onBlur={() => setTouched(prev => ({ ...prev, password: true }))}
                  className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                    errors.password && touched.password ? 'border-[#c44536] focus:border-[#c44536]' : ''
                  }`}
                />
                {touched.password && (
                  <div className="mt-3 space-y-2 p-3 bg-[#f5f4f0] rounded-lg">
                    <p className="text-[12px] text-[#6b7669] mb-2">Password must contain:</p>
                    {passwordRequirements.map((req, index) => {
                      const passes = req.test(newPassword);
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
                  placeholder="Re-enter your new password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (touched.confirmPassword) {
                      setErrors(prev => ({ ...prev, confirmPassword: e.target.value !== newPassword ? 'Passwords do not match' : '' }));
                    }
                  }}
                  onBlur={() => setTouched(prev => ({ ...prev, confirmPassword: true }))}
                  className={`h-12 bg-[#f5f4f0] border-transparent focus:border-[#4a7c59] focus:bg-white transition-all ${
                    errors.confirmPassword && touched.confirmPassword ? 'border-[#c44536] focus:border-[#c44536]' : ''
                  }`}
                />
                {errors.confirmPassword && touched.confirmPassword && (
                  <p className="text-[13px] text-[#c44536] flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <Button 
                type="submit"
                className="w-full h-12 bg-[#4a7c59] hover:bg-[#3d6849] text-white rounded-xl transition-all"
                size="lg"
              >
                Reset Password
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
