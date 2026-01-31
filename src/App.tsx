import React, { useState, useEffect } from "react";
import { LoginStartPage } from "./components/LoginStartPage";
import { LoginPage } from "./components/LoginPage";
import { SignUpPage } from "./components/SignUpPage";
import { ForgotPasswordPage } from "./components/ForgotPasswordPage";
import {
  PersonalDetailsPage,
  type PersonalDetails,
} from "./components/PersonalDetailsPage";
import { Dashboard } from "./components/Dashboard";
import { ProfilePage } from "./components/ProfilePage";
import { SettingsPage } from "./components/SettingsPage";
import { MyLandPage } from "./components/MyLandPage";
import { AddLandPage } from "./components/AddLandPage";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner@2.0.3";
import { authApi, userApi, landApi, TokenManager } from "./services/api";

type Page =
  | "start"
  | "login"
  | "signup"
  | "forgot-password"
  | "personal-details"
  | "dashboard"
  | "my-land"
  | "add-land"
  | "profile"
  | "settings";

export interface LandData {
  id: string;
  state: string;
  city: string;
  surveyNumber: string;
  address?: string;
  latitude?: number;
  longitude?: number;
}

interface UserData {
  username: string;
  password: string;
  personalDetails?: PersonalDetails;
  lands: LandData[];
  activeLandId: string | null;
  isAuthenticated: boolean;
  lastUpdated?: string;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("start");
  const [userData, setUserData] = useState<UserData>({
    username: "",
    password: "",
    lands: [],
    activeLandId: null,
    isAuthenticated: false,
  });
  const [tempSignupData, setTempSignupData] = useState<{
    username: string;
    password: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (TokenManager.isAuthenticated()) {
        try {
          const response = await userApi.getProfile();
          if (response.success && response.data) {
            setUserData({
              username: response.data.phoneNumber,
              password: "",
              personalDetails: response.data.personalDetails,
              lands: response.data.lands.map((land, idx) => ({
                id: idx.toString(),
                state: land.state,
                city: land.city,
                surveyNumber: land.surveyNumber,
                address: land.address
              })),
              activeLandId: response.data.activeLandId,
              isAuthenticated: true,
              lastUpdated: response.data.lastUpdated
            });
            setCurrentPage("dashboard");
          }
        } catch (error) {
          console.error("Auth check failed:", error);
          TokenManager.removeToken();
        }
      }
      setIsLoading(false);
    };
    
    checkAuth();
  }, []);

  const handleLogin = async (
    username: string,
    password: string,
    rememberMe: boolean,
  ) => {
    try {
      setIsLoading(true);
      const response = await authApi.login({
        phoneNumber: username,
        password,
        rememberMe
      });

      if (response.success && response.data) {
        setUserData({
          username: response.data.user.phoneNumber,
          password: "",
          personalDetails: response.data.user.personalDetails,
          lands: response.data.user.lands.map((land, idx) => ({
            id: idx.toString(),
            state: land.state,
            city: land.city,
            surveyNumber: land.surveyNumber,
            address: land.address
          })),
          activeLandId: response.data.user.activeLandId,
          isAuthenticated: true,
          lastUpdated: response.data.user.lastUpdated
        });
        toast.success("Welcome back! Login successful.");
        
        // ✅ IMMEDIATE navigation to dashboard on successful 200 OK
        console.log('[Login] ✅ Success! Immediately navigating to dashboard...');
        setCurrentPage("dashboard");
      }
    } catch (error: any) {
      // Distinguish between network error and API error
      console.error('[Login] Error caught in handler:', {
        message: error.message,
        isNetworkError: error.isNetworkError,
        isApiError: error.isApiError,
        statusCode: error.statusCode
      });
      
      if (error.isNetworkError) {
        toast.error("Cannot connect to server. Please check if the backend is running on port 5000.");
      } else if (error.statusCode === 401) {
        toast.error("Invalid phone number or password. Please try again.");
      } else {
        toast.error(error.message || "Login failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUpContinue = (
    username: string,
    password: string,
  ) => {
    setTempSignupData({ username, password });
    setCurrentPage("personal-details");
  };

  const handlePersonalDetailsComplete = async (
    details: PersonalDetails,
  ) => {
    if (tempSignupData) {
      try {
        setIsLoading(true);
        console.log('[Registration] Starting registration with details:', {
          phoneNumber: tempSignupData.username,
          personalDetails: details
        });
        
        const response = await authApi.register({
          phoneNumber: tempSignupData.username,
          password: tempSignupData.password,
          personalDetails: details
        });

        console.log('[Registration] API Response:', response);

        // Explicitly check for 201 Created / success response
        if (response.success && response.data) {
          console.log('[Registration] ✅ Success! Immediately navigating to dashboard...');
          
          setUserData({
            username: response.data.user.phoneNumber,
            password: "",
            personalDetails: response.data.user.personalDetails,
            lands: response.data.user.lands.map((land, idx) => ({
              id: idx.toString(),
              state: land.state,
              city: land.city,
              surveyNumber: land.surveyNumber,
              address: land.address
            })),
            activeLandId: response.data.user.activeLandId,
            isAuthenticated: true,
            lastUpdated: response.data.user.lastUpdated
          });
          setTempSignupData(null);
          toast.success("Registration complete! Welcome to PRF Technology.");
          
          // ✅ IMMEDIATE navigation to dashboard on successful 201 Created
          setCurrentPage("dashboard");
          return; // Exit early on success - no error handling needed
        } else {
          // Handle unexpected response format
          console.error('[Registration] Unexpected response format:', response);
          toast.error(response.message || "Registration failed. Unexpected response.");
        }
      } catch (error: any) {
        // Detailed error logging
        console.error('[Registration] Error caught in handler:', {
          name: error.name,
          message: error.message,
          isNetworkError: error.isNetworkError,
          isApiError: error.isApiError,
          statusCode: error.statusCode,
          rawResponse: error.rawResponse
        });
        
        // Distinguish between network error and API error
        if (error.isNetworkError) {
          toast.error("Cannot connect to server. Please check if the backend is running on port 5000.");
        } else if (error.statusCode === 409) {
          // Duplicate phone number
          toast.error("This phone number is already registered. Please login instead.");
        } else if (error.statusCode === 503) {
          // Database unavailable
          toast.error("Database is temporarily unavailable. Please try again in a moment.");
        } else {
          toast.error(error.message || "Registration failed. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleForgotPasswordSuccess = () => {
    toast.success(
      "Password reset successful! Please login with your new password.",
    );
    setCurrentPage("login");
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
      // Clear all user data and session
      setUserData({
        username: "",
        password: "",
        lands: [],
        activeLandId: null,
        isAuthenticated: false,
      });
      setTempSignupData(null);
      // Clear any stored session data
      localStorage.removeItem("prf_personal_details_draft");
      localStorage.removeItem("prf_profile_data");
      // Redirect to Login Start Page
      setCurrentPage("start");
      toast.info("You have been logged out successfully.");
    } catch (error: any) {
      console.error("Logout error:", error);
      toast.error("Logout failed. Please try again.");
    }
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
  };

  const handleProfileUpdate = async (
    updatedDetails: PersonalDetails,
  ) => {
    try {
      setIsLoading(true);
      const response = await userApi.updateProfile(updatedDetails);
      
      if (response.success) {
        setUserData((prev) => ({
          ...prev,
          personalDetails: updatedDetails,
          lastUpdated: new Date().toISOString(),
        }));
        toast.success("Profile updated successfully! Dashboard data synced.");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddLand = async (landData: Omit<LandData, "id">) => {
    try {
      setIsLoading(true);
      const response = await landApi.addLand(landData);
      
      if (response.success && response.data) {
        const newLand: LandData = {
          ...landData,
          id: response.data.landId,
        };

        setUserData((prev) => ({
          ...prev,
          lands: [...prev.lands, newLand],
          activeLandId: prev.activeLandId || newLand.id,
          lastUpdated: new Date().toISOString(),
        }));

        toast.success("Land added successfully!");
        setCurrentPage("my-land");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to add land. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLand = async (landId: string) => {
    try {
      setIsLoading(true);
      const landIndex = userData.lands.findIndex(land => land.id === landId);
      
      if (landIndex === -1) {
        toast.error("Land not found.");
        return;
      }

      const response = await landApi.deleteLand(landIndex);
      
      if (response.success && response.data) {
        setUserData((prev) => {
          const newLands = response.data!.lands.map((land, idx) => ({
            id: idx.toString(),
            state: land.state,
            city: land.city,
            surveyNumber: land.surveyNumber,
            address: land.address
          }));

          return {
            ...prev,
            lands: newLands,
            activeLandId: response.data!.activeLandId,
            lastUpdated: new Date().toISOString(),
          };
        });

        toast.success("Land removed successfully!");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to delete land. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetActiveLand = async (landId: string) => {
    try {
      setIsLoading(true);
      const landIndex = userData.lands.findIndex(land => land.id === landId);
      
      if (landIndex === -1) {
        toast.error("Land not found.");
        return;
      }

      const response = await landApi.setActiveLand(landIndex);
      
      if (response.success) {
        setUserData((prev) => ({
          ...prev,
          activeLandId: landId,
          lastUpdated: new Date().toISOString(),
        }));

        toast.success("Active land updated!");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to update active land. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Session protection: redirect to login if trying to access protected pages while logged out
  const isProtectedPage = (page: Page): boolean => {
    return [
      "dashboard",
      "my-land",
      "add-land",
      "profile",
      "settings",
    ].includes(page);
  };

  // Render current page
  const renderPage = () => {
    // Show loading state
    if (isLoading && currentPage === "start") {
      return (
        <div className="min-h-screen bg-gradient-to-br from-[#faf9f7] via-[#f5f4f0] to-[#e8e6e1] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4a7c59] mx-auto"></div>
            <p className="mt-4 text-[#6b7669]">Loading...</p>
          </div>
        </div>
      );
    }

    // Security check: prevent access to protected pages when not authenticated
    if (
      isProtectedPage(currentPage) &&
      !userData.isAuthenticated
    ) {
      setCurrentPage("start");
      toast.error("Please login to access this page.");
      return (
        <LoginStartPage
          onLogin={() => setCurrentPage("login")}
          onSignUp={() => setCurrentPage("signup")}
        />
      );
    }

    switch (currentPage) {
      case "start":
        return (
          <LoginStartPage
            onLogin={() => setCurrentPage("login")}
            onSignUp={() => setCurrentPage("signup")}
          />
        );

      case "login":
        return (
          <LoginPage
            onBack={() => setCurrentPage("start")}
            onLogin={handleLogin}
            onForgotPassword={() =>
              setCurrentPage("forgot-password")
            }
          />
        );

      case "signup":
        return (
          <SignUpPage
            onBack={() => setCurrentPage("start")}
            onContinue={handleSignUpContinue}
          />
        );

      case "forgot-password":
        return (
          <ForgotPasswordPage
            onBack={() => setCurrentPage("login")}
            onSuccess={handleForgotPasswordSuccess}
          />
        );

      case "personal-details":
        return (
          <PersonalDetailsPage
            onComplete={handlePersonalDetailsComplete}
            onBack={() => setCurrentPage("signup")}
          />
        );

      case "dashboard":
        return (
          <Dashboard
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            userData={userData}
          />
        );

      case "my-land":
        return (
          <MyLandPage
            onNavigate={handleNavigate}
            onLogout={handleLogout}
            lands={userData.lands}
            activeLandId={userData.activeLandId}
            onSetActiveLand={handleSetActiveLand}
            onDeleteLand={handleDeleteLand}
            username={userData.username}
          />
        );

      case "add-land":
        return (
          <AddLandPage
            onBack={() => setCurrentPage("my-land")}
            onSave={handleAddLand}
            username={userData.username}
          />
        );

      case "profile":
        return userData.personalDetails ? (
          <ProfilePage
            onBack={() => setCurrentPage("dashboard")}
            initialData={{
              ...userData.personalDetails,
              username: userData.username,
            }}
            onUpdate={handleProfileUpdate}
          />
        ) : null;

      case "settings":
        return (
          <SettingsPage
            onBack={() => setCurrentPage("dashboard")}
          />
        );

      default:
        return (
          <LoginStartPage
            onLogin={() => setCurrentPage("login")}
            onSignUp={() => setCurrentPage("signup")}
          />
        );
    }
  };

  return (
    <>
      {renderPage()}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "white",
            color: "#2c3e2d",
            border: "1px solid rgba(74, 124, 89, 0.2)",
          },
          className: "sonner-toast",
        }}
      />
    </>
  );
}