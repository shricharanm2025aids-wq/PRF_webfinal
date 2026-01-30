import React, { useState } from 'react';
import { AppHeader } from './AppHeader';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import type { LandData } from '../App';
import { 
  MapPin, 
  Plus, 
  Trash2, 
  CheckCircle2,
  LayoutDashboard, 
  User, 
  LogOut,
  Settings
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface MyLandPageProps {
  onNavigate: (page: string) => void;
  onLogout: () => void;
  lands: LandData[];
  activeLandId: string | null;
  onSetActiveLand: (landId: string) => void;
  onDeleteLand: (landId: string) => void;
  username: string;
}

export function MyLandPage({ 
  onNavigate, 
  onLogout, 
  lands, 
  activeLandId, 
  onSetActiveLand, 
  onDeleteLand,
  username 
}: MyLandPageProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [landToDelete, setLandToDelete] = useState<string | null>(null);

  const handleDeleteClick = (landId: string) => {
    setLandToDelete(landId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (landToDelete) {
      onDeleteLand(landToDelete);
      setDeleteDialogOpen(false);
      setLandToDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf9f7] via-[#f5f4f0] to-[#e8e6e1] flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-white border-r border-[#e8e6e1] flex flex-col">
        <div className="p-6 border-b border-[#e8e6e1]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-[#4a7c59] to-[#6b8e5f] rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">🌱</span>
            </div>
            <div>
              <h2 className="text-[#2c3e2d]" style={{ fontWeight: 700, fontSize: '16px' }}>PRF Technology</h2>
              <p className="text-[11px] text-[#6b7669]">Precision Farming</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-[#6b7669] hover:bg-[#f5f4f0] hover:text-[#2c3e2d]"
            onClick={() => onNavigate('dashboard')}
          >
            <LayoutDashboard className="mr-3 h-5 w-5" />
            Dashboard
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start bg-[#4a7c59]/10 text-[#4a7c59]"
          >
            <MapPin className="mr-3 h-5 w-5" />
            My Land
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-[#6b7669] hover:bg-[#f5f4f0] hover:text-[#2c3e2d]"
            onClick={() => onNavigate('profile')}
          >
            <User className="mr-3 h-5 w-5" />
            Profile
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-[#6b7669] hover:bg-[#f5f4f0] hover:text-[#2c3e2d]"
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
      <div className="flex-1 flex flex-col">
        <AppHeader username={username} />

        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-[#2c3e2d]" style={{ fontWeight: 700, fontSize: '28px' }}>
                  My Land
                </h1>
                <p className="text-[#6b7669] mt-1">
                  Manage all your registered land parcels
                </p>
              </div>
              <Button
                onClick={() => onNavigate('add-land')}
                className="bg-[#4a7c59] hover:bg-[#3d6849] text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add New Land
              </Button>
            </div>

            {/* Land Cards Grid */}
            {lands.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-[#4a7c59]/10 rounded-full flex items-center justify-center">
                    <MapPin className="h-8 w-8 text-[#4a7c59]" />
                  </div>
                  <div>
                    <h3 className="text-[#2c3e2d] mb-2" style={{ fontWeight: 600, fontSize: '18px' }}>
                      No Land Registered
                    </h3>
                    <p className="text-[#6b7669] mb-4">
                      Add your first land parcel to get started with precision farming
                    </p>
                    <Button
                      onClick={() => onNavigate('add-land')}
                      className="bg-[#4a7c59] hover:bg-[#3d6849] text-white"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add New Land
                    </Button>
                  </div>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lands.map((land) => (
                  <Card 
                    key={land.id}
                    className={`relative overflow-hidden transition-all ${
                      land.id === activeLandId 
                        ? 'border-2 border-[#4a7c59] shadow-lg' 
                        : 'border border-[#e8e6e1] hover:border-[#4a7c59]/50'
                    }`}
                  >
                    {land.id === activeLandId && (
                      <div className="absolute top-0 right-0">
                        <Badge className="bg-[#4a7c59] text-white rounded-tl-none rounded-br-none">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Active
                        </Badge>
                      </div>
                    )}

                    <CardHeader>
                      <CardTitle className="text-[#2c3e2d] flex items-start justify-between">
                        <span style={{ fontSize: '18px' }}>Survey No. {land.surveyNumber}</span>
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[14px] text-[#6b7669]">
                          <MapPin className="h-4 w-4" />
                          <span>{land.city}, {land.state}</span>
                        </div>
                        {land.address && (
                          <p className="text-[13px] text-[#8b9d83] pl-6">
                            {land.address}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2 pt-2">
                        {land.id !== activeLandId && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onSetActiveLand(land.id)}
                            className="flex-1 border-[#4a7c59] text-[#4a7c59] hover:bg-[#4a7c59]/10"
                          >
                            Set as Active
                          </Button>
                        )}
                        
                        {lands.length > 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteClick(land.id)}
                            className="border-[#c44536] text-[#c44536] hover:bg-[#c44536]/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this land from your account. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-[#c44536] hover:bg-[#a83929] text-white"
            >
              Delete Land
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}