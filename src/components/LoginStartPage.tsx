import React from 'react';
import { AuthHeader } from './AuthHeader';
import { Button } from './ui/button';
import { LogIn, UserPlus } from 'lucide-react';

interface LoginStartPageProps {
  onLogin: () => void;
  onSignUp: () => void;
}

export function LoginStartPage({ onLogin, onSignUp }: LoginStartPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf9f7] via-[#f5f4f0] to-[#e8e6e1] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-8">
          <AuthHeader 
            title="Welcome to PRF Technology"
            subtitle="Building climate-resilient agriculture through precision farming and data-driven insights"
          />
          
          <div className="space-y-4 pt-4">
            <Button 
              onClick={onLogin}
              className="w-full h-12 bg-[#4a7c59] hover:bg-[#3d6849] text-white rounded-xl transition-all"
              size="lg"
            >
              <LogIn className="mr-2 h-5 w-5" />
              Login to Your Account
            </Button>
            
            <Button 
              onClick={onSignUp}
              variant="outline"
              className="w-full h-12 border-2 border-[#4a7c59] text-[#4a7c59] hover:bg-[#f5f4f0] rounded-xl transition-all"
              size="lg"
            >
              <UserPlus className="mr-2 h-5 w-5" />
              Create New Account
            </Button>
          </div>
          
          <div className="pt-4 text-center">
            <p className="text-[13px] text-[#6b7669] leading-relaxed">
              Empowering farmers with technology for sustainable and resilient agriculture
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
