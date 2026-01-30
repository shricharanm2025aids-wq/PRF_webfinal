import React from 'react';
import { PRFLogo } from './PRFLogo';
import { Bell, User } from 'lucide-react';
import { Button } from './ui/button';

interface AppHeaderProps {
  onNotificationClick?: () => void;
  onProfileClick?: () => void;
  notificationCount?: number;
}

export function AppHeader({ 
  onNotificationClick, 
  onProfileClick,
  notificationCount = 0 
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="flex h-16 items-center justify-between px-6">
        <PRFLogo size="md" />
        
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="icon"
            className="relative h-10 w-10 rounded-full hover:bg-[#e8e6e1]"
            onClick={onNotificationClick}
          >
            <Bell className="h-5 w-5 text-[#2c3e2d]" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[#c44536] text-white flex items-center justify-center text-[11px]" style={{ fontWeight: 600 }}>
                {notificationCount > 9 ? '9+' : notificationCount}
              </span>
            )}
          </Button>
          
          <Button 
            variant="ghost" 
            size="icon"
            className="h-10 w-10 rounded-full hover:bg-[#e8e6e1]"
            onClick={onProfileClick}
          >
            <User className="h-5 w-5 text-[#2c3e2d]" />
          </Button>
        </div>
      </div>
    </header>
  );
}
