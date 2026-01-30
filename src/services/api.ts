// API Configuration
// @ts-ignore - Vite provides import.meta.env
const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || 'http://localhost:5000/api';

// Types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any[];
}

export interface LoginRequest {
  phoneNumber: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  phoneNumber: string;
  password: string;
  personalDetails?: {
    name: string;
    phoneNumber: string;
    age: string;
    gender: string;
    state: string;
    city: string;
    surveyNumber: string;
    address: string;
  };
}

export interface ResetPasswordRequest {
  phoneNumber: string;
  newPassword: string;
}

export interface LandRequest {
  state: string;
  city: string;
  surveyNumber: string;
  address?: string;
}

export interface UserProfile {
  id: string;
  phoneNumber: string;
  personalDetails?: {
    name: string;
    phoneNumber: string;
    age: string;
    gender: string;
    state: string;
    city: string;
    surveyNumber: string;
    address: string;
  };
  lands: Array<{
    _id?: string;
    state: string;
    city: string;
    surveyNumber: string;
    address?: string;
  }>;
  activeLandId: string | null;
  lastUpdated: string;
}

// Token management
class TokenManager {
  private static TOKEN_KEY = 'prf_auth_token';

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

// API Client
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const token = TokenManager.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      ...options,
      credentials: 'include', // Include credentials for CORS
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    };

    // Log the full request details BEFORE execution
    console.log(`[API] ═══════════════════════════════════════════════`);
    console.log(`[API] 📤 REQUEST: ${options.method || 'GET'} ${url}`);
    console.log(`[API] Base URL: ${this.baseUrl}`);
    console.log(`[API] Endpoint: ${endpoint}`);
    console.log(`[API] Full URL: ${url}`);
    console.log(`[API] Headers:`, config.headers);
    if (options.body) {
      try {
        console.log(`[API] Body:`, JSON.parse(options.body as string));
      } catch {
        console.log(`[API] Body: [non-JSON body]`);
      }
    }
    console.log(`[API] ───────────────────────────────────────────────`);

    try {
      const response = await fetch(url, config);
      
      // Handle non-JSON responses
      const contentType = response.headers.get('content-type');
      let data: any;
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.error('[API] Non-JSON response:', text);
        throw new Error('Server returned non-JSON response');
      }

      if (!response.ok) {
        // Log the raw error response for debugging
        console.error(`[API] RAW Error Response (${response.status}):`, {
          status: response.status,
          statusText: response.statusText,
          data: data,
          errorCode: data.errorCode,
          message: data.message,
          debug: data.debug
        });
        
        // Handle specific error codes from backend
        const errorCode = data.errorCode;
        let userMessage = data.message || `HTTP ${response.status}: ${response.statusText}`;
        
        switch (errorCode) {
          case 'DB_UNAVAILABLE':
          case 'DB_TIMEOUT':
            userMessage = 'Database is currently unavailable. Please ensure MongoDB is running and try again.';
            break;
          case 'PHONE_EXISTS':
          case 'DUPLICATE_PHONE':
            userMessage = 'This phone number is already registered. Please login instead.';
            break;
          case 'INVALID_PHONE':
            userMessage = 'Please enter a valid 10-digit phone number.';
            break;
          case 'WEAK_PASSWORD':
            userMessage = 'Password must be at least 6 characters long.';
            break;
          case 'INVALID_CREDENTIALS':
            userMessage = 'Invalid phone number or password.';
            break;
          case 'VALIDATION_ERROR':
            userMessage = data.errors?.join('. ') || 'Please check your input and try again.';
            break;
        }
        
        // Create enhanced error with raw data attached
        const enhancedError = new Error(userMessage);
        (enhancedError as any).rawResponse = data;
        (enhancedError as any).statusCode = response.status;
        (enhancedError as any).isApiError = true; // Flag: This is an API error (400/500), not a network failure
        (enhancedError as any).isNetworkError = false;
        throw enhancedError;
      }

      // ✅ SUCCESS - Log clearly
      console.log(`[API] ✅ SUCCESS Response:`, data);
      console.log(`[API] ═══════════════════════════════════════════════`);
      return data;
    } catch (error: any) {
      // Log the raw exception object for debugging
      console.error('[API] ❌ EXCEPTION CAUGHT:', {
        name: error.name,
        message: error.message,
        rawResponse: error.rawResponse,
        statusCode: error.statusCode,
        isApiError: error.isApiError,
        isNetworkError: error.isNetworkError,
        stack: error.stack?.split('\n').slice(0, 5).join('\n')
      });
      console.log(`[API] ═══════════════════════════════════════════════`);
      
      // DISTINGUISH: Network failure (server down) vs API error (400/500)
      if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        // This is a NETWORK FAILURE - server is not reachable
        console.error('[API] 🔴 NETWORK FAILURE - Server not reachable:', {
          url,
          method: options.method || 'GET',
          diagnosis: [
            `1. Is backend running? Check: ${this.baseUrl}/health`,
            '2. Port mismatch? Frontend expects: ' + this.baseUrl,
            '3. CORS blocking? Check browser Network tab for preflight errors',
            '4. Protocol mismatch? (http vs https)'
          ]
        });
        
        const networkError = new Error(`Cannot connect to server at ${this.baseUrl}. Is the backend running?`);
        (networkError as any).isNetworkError = true;
        (networkError as any).isApiError = false;
        throw networkError;
      }
      
      // If it already has API error flag, re-throw as-is
      if (error.isApiError) {
        throw error;
      }
      
      // Unknown error
      console.error('[API] ⚠️ Unknown error type:', error);
      throw new Error(error.message || 'An unexpected error occurred');
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put<T>(endpoint: string, data: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Create API instance
const apiClient = new ApiClient(API_BASE_URL);

// Authentication API
export const authApi = {
  async login(credentials: LoginRequest) {
    const response = await apiClient.post<{ token: string; user: UserProfile }>(
      '/auth/login',
      credentials
    );
    if (response.success && response.data?.token) {
      TokenManager.setToken(response.data.token);
    }
    return response;
  },

  async register(userData: RegisterRequest) {
    const response = await apiClient.post<{ token: string; user: UserProfile }>(
      '/auth/register',
      userData
    );
    if (response.success && response.data?.token) {
      TokenManager.setToken(response.data.token);
    }
    return response;
  },

  async verifyOTP(phoneNumber: string, otp: string) {
    return apiClient.post<void>('/auth/verify-otp', { phoneNumber, otp });
  },

  async resetPassword(data: ResetPasswordRequest) {
    return apiClient.post<void>('/auth/reset-password', data);
  },

  async logout() {
    try {
      await apiClient.post<void>('/auth/logout', {});
    } finally {
      TokenManager.removeToken();
    }
  },

  isAuthenticated(): boolean {
    return TokenManager.isAuthenticated();
  },
};

// Land API
export const landApi = {
  async getLands() {
    return apiClient.get<{ lands: any[]; activeLandId: string | null }>('/lands');
  },

  async addLand(landData: LandRequest) {
    return apiClient.post<{ land: any; landId: string }>('/lands', landData);
  },

  async updateLand(landIndex: number, landData: Partial<LandRequest>) {
    return apiClient.put<{ land: any }>(`/lands/${landIndex}`, landData);
  },

  async deleteLand(landIndex: number) {
    return apiClient.delete<{ lands: any[]; activeLandId: string | null }>(
      `/lands/${landIndex}`
    );
  },

  async setActiveLand(landIndex: number) {
    return apiClient.put<{ activeLandId: string; activeLand: any }>(
      `/lands/active/${landIndex}`,
      {}
    );
  },
};

// User API
export const userApi = {
  async getProfile() {
    return apiClient.get<UserProfile>('/profile');
  },

  async updateProfile(personalDetails: Partial<UserProfile['personalDetails']>) {
    return apiClient.put<{ personalDetails: any; lastUpdated: string }>(
      '/profile',
      { personalDetails }
    );
  },

  async getDashboard() {
    return apiClient.get<any>('/dashboard');
  },
};

// Health check
export const healthCheck = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
};

export { TokenManager };
