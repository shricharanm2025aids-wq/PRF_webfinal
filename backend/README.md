# PRF Technology - Full-Stack Setup Guide

This document provides comprehensive setup instructions for the PRF Technology precision farming application.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React + Vite)                  │
│                     http://localhost:5173                       │
├─────────────────────────────────────────────────────────────────┤
│                              ↕                                  │
│                         API Service Layer                       │
│                  (src/services/api.ts)                          │
├─────────────────────────────────────────────────────────────────┤
│                              ↕                                  │
│               Backend (Node.js + Express + TypeScript)          │
│                     http://localhost:5000/api                   │
├─────────────────────────────────────────────────────────────────┤
│                              ↕                                  │
│                    Database (MongoDB)                           │
│                  mongodb://localhost:27017                      │
└─────────────────────────────────────────────────────────────────┘
```

## Prerequisites

- Node.js v18+ (LTS recommended)
- npm v9+ or yarn
- MongoDB v6+ (local installation or MongoDB Atlas)

## Quick Start

### 1. Install MongoDB (Local)

**Windows:**
```powershell
# Using winget
winget install MongoDB.Server

# OR download from: https://www.mongodb.com/try/download/community
```

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

**Linux (Ubuntu):**
```bash
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

### 2. Backend Setup

```powershell
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file (already exists, but verify)
# Copy .env.example to .env if needed

# Start development server
npm run dev
```

The backend will start at `http://localhost:5000`

### 3. Frontend Setup

```powershell
# Navigate to project root (frontend)
cd ..

# Install dependencies (if not already done)
npm install

# Create environment file (already exists)
# Ensure .env has: VITE_API_BASE_URL=http://localhost:5000/api

# Start development server
npm run dev
```

The frontend will start at `http://localhost:5173`

## Environment Variables

### Backend (.env)

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/prf_technology

# JWT Secret (CHANGE IN PRODUCTION!)
JWT_SECRET=prf_technology_2026_secure_secret_key_development
JWT_EXPIRES_IN=7d

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)

```env
# API Base URL
VITE_API_BASE_URL=http://localhost:5000/api
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/verify-otp` | Verify OTP | No |
| POST | `/api/auth/reset-password` | Reset password | No |
| POST | `/api/auth/logout` | Logout user | Yes |

### User Profile

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/profile` | Get user profile | Yes |
| PUT | `/api/profile` | Update user profile | Yes |
| GET | `/api/dashboard` | Get dashboard data | Yes |

### Land Management

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/lands` | Get all lands | Yes |
| POST | `/api/lands` | Add new land | Yes |
| PUT | `/api/lands/:landIndex` | Update land | Yes |
| DELETE | `/api/lands/:landIndex` | Delete land | Yes |
| PUT | `/api/lands/active/:landIndex` | Set active land | Yes |

### Health Check

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/health` | Check API status | No |

## Data Models

### User Schema

```typescript
interface User {
  phoneNumber: string;          // 10-digit phone (unique)
  password: string;             // Hashed password
  personalDetails?: {
    name: string;
    phoneNumber: string;
    age: string;
    gender: 'male' | 'female' | 'other';
    state: string;
    city: string;
    surveyNumber: string;
    address: string;
  };
  lands: Land[];
  activeLandId: string | null;
  isAuthenticated: boolean;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Land Schema

```typescript
interface Land {
  state: string;
  city: string;
  surveyNumber: string;
  address?: string;
}
```

## Request/Response Examples

### Register User

**Request:**
```json
POST /api/auth/register
{
  "phoneNumber": "9876543210",
  "password": "Password123",
  "personalDetails": {
    "name": "Rajesh Kumar",
    "phoneNumber": "9876543210",
    "age": "42",
    "gender": "male",
    "state": "Maharashtra",
    "city": "Nashik",
    "surveyNumber": "123/4A",
    "address": "Village Malegaon, District Nashik"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "65a1234567890abcdef12345",
      "phoneNumber": "9876543210",
      "personalDetails": {...},
      "lands": [...],
      "activeLandId": "0",
      "lastUpdated": "2026-01-30T10:00:00.000Z"
    }
  }
}
```

### Login User

**Request:**
```json
POST /api/auth/login
{
  "phoneNumber": "9876543210",
  "password": "Password123",
  "rememberMe": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {...}
  }
}
```

## Troubleshooting

### "Connection Refused" Error

1. Ensure MongoDB is running:
   ```powershell
   # Windows
   net start MongoDB
   
   # macOS/Linux
   mongod --dbpath /path/to/db
   ```

2. Verify backend is running:
   ```powershell
   curl http://localhost:5000/api/health
   ```

3. Check CORS configuration in backend if frontend can't connect

### "Type Mismatch" Errors

- Ensure all API responses follow the expected TypeScript interfaces
- Check `src/services/api.ts` for type definitions
- Backend validates all inputs with express-validator

### MongoDB Connection Issues

1. Check MongoDB is installed and running
2. Verify connection string in `.env`
3. For MongoDB Atlas, ensure IP is whitelisted

## Production Deployment

### Backend

1. Set `NODE_ENV=production`
2. Use a strong, unique `JWT_SECRET`
3. Use MongoDB Atlas or a managed MongoDB service
4. Deploy to platforms like Railway, Render, or AWS

### Frontend

1. Build for production:
   ```bash
   npm run build
   ```
2. Set `VITE_API_BASE_URL` to production backend URL
3. Deploy to Vercel, Netlify, or similar

## Security Considerations

- All passwords are hashed with bcrypt (10 rounds)
- JWT tokens expire based on `JWT_EXPIRES_IN`
- CORS is configured for specific origins
- Helmet.js provides security headers
- Input validation on all endpoints

## Scripts

### Backend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run compiled production server |

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

## License

MIT License
