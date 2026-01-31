# Database Seeding Guide

## Overview
This document provides instructions for seeding the database with 10 diverse, realistic test users.

## Running the Seeder

### Option 1: Using ts-node (Recommended for Development)
```bash
cd backend
npm run seed
```

### Option 2: Using Compiled JavaScript
```bash
cd backend
npm run seed:compiled
```

### Option 3: Direct Execution
```bash
cd backend
npx ts-node src/scripts/seed.ts
```

## What the Seeder Does

1. **Connects to MongoDB** - Uses your configured database connection
2. **Clears existing users** - Removes all current user records (optional behavior)
3. **Hashes passwords** - Uses bcryptjs with salt rounds matching your auth controller
4. **Inserts 10 users** - Creates diverse, realistic test accounts
5. **Validates schema** - Ensures all required fields match the User model
6. **Tests password** - Verifies bcrypt comparison works correctly
7. **Displays credentials** - Logs all login credentials to console

## Test User Credentials

### 1. Rajesh Kumar (Karnataka - Multiple Lands)
- **Phone:** 9876543210
- **Password:** Farmer123!
- **State:** Karnataka
- **City:** Bangalore
- **Lands:** 2 (Bangalore, Mysore)

### 2. Priya Sharma (Punjab)
- **Phone:** 8765432109
- **Password:** SecurePass456#
- **State:** Punjab
- **City:** Ludhiana
- **Lands:** 1

### 3. Mohammed Ali (Maharashtra - Multiple Lands)
- **Phone:** 7654321098
- **Password:** TestUser789@
- **State:** Maharashtra
- **City:** Pune
- **Lands:** 3 (Pune, Nashik, Satara)

### 4. Lakshmi Devi (Andhra Pradesh)
- **Phone:** 6543210987
- **Password:** Welcome2024$
- **State:** Andhra Pradesh
- **City:** Guntur
- **Lands:** 1

### 5. Suresh Patel (Gujarat - Multiple Lands)
- **Phone:** 5432109876
- **Password:** Harvest2024%
- **State:** Gujarat
- **City:** Anand
- **Lands:** 2 (Anand, Vadodara)

### 6. Anita Reddy (Telangana)
- **Phone:** 4321098765
- **Password:** AgriTech123&
- **State:** Telangana
- **City:** Hyderabad
- **Lands:** 1

### 7. Vijay Singh (Rajasthan - Multiple Lands)
- **Phone:** 3210987654
- **Password:** CropMonitor456*
- **State:** Rajasthan
- **City:** Jaipur
- **Lands:** 2 (Jaipur, Ajmer)

### 8. Kavita Nair (Kerala)
- **Phone:** 2109876543
- **Password:** SmartFarm789(
- **State:** Kerala
- **City:** Kochi
- **Lands:** 1

### 9. Amit Desai (Tamil Nadu - Multiple Lands)
- **Phone:** 1098765432
- **Password:** FieldData2024)
- **State:** Tamil Nadu
- **City:** Coimbatore
- **Lands:** 2 (Coimbatore, Salem)

### 10. Deepa Iyer (Uttar Pradesh)
- **Phone:** 9012345678
- **Password:** Precision2024+
- **State:** Uttar Pradesh
- **City:** Lucknow
- **Lands:** 1

## Testing Login Flow

1. Start your backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Use any of the phone numbers and passwords above to log in

3. Expected behavior:
   - POST to `/api/auth/login` should return JWT token
   - User should be redirected to dashboard
   - Personal details should be populated
   - Lands array should contain the specified properties

## Password Security Features

- **Hashing Algorithm:** bcryptjs (same as production)
- **Salt Rounds:** 10 (automatically generated)
- **Plain Text:** Never stored in database
- **Verification:** Script tests bcrypt.compare() to ensure login will work

## User Data Diversity

The seed data includes:
- ✅ 6 Male, 4 Female users
- ✅ Ages ranging from 34 to 52
- ✅ 10 different Indian states
- ✅ Various land configurations (1-3 lands per user)
- ✅ Complete personal details (name, phone, age, gender, address)
- ✅ Realistic survey numbers and addresses
- ✅ All required schema fields populated

## Troubleshooting

### Database Connection Failed
**Issue:** Script cannot connect to MongoDB  
**Solution:** 
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- Script will automatically use in-memory DB as fallback

### Duplicate Key Error
**Issue:** Users already exist with same phone numbers  
**Solution:**
- Script automatically clears existing users
- To preserve existing data, comment out `User.deleteMany({})` in seed.ts

### Password Comparison Fails
**Issue:** Verification shows password mismatch  
**Solution:**
- Check bcrypt version matches backend dependencies
- Ensure salt rounds (10) match authController
- Review hash generation in seed.ts

### TypeScript Compilation Errors
**Issue:** ts-node fails to run seed.ts  
**Solution:**
```bash
npm run build
npm run seed:compiled
```

## Schema Validation

The seeder ensures:
- ✅ Phone numbers are exactly 10 digits
- ✅ Passwords are properly hashed before storage
- ✅ Gender values are valid enums (male/female/other)
- ✅ Personal details contain all required fields
- ✅ Land objects include state, city, surveyNumber
- ✅ Timestamps (createdAt, updatedAt) auto-generate
- ✅ isAuthenticated defaults to false
- ✅ activeLandId defaults to null

## Quick Test Commands

### Test User 1 Login (Rajesh Kumar)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"9876543210","password":"Farmer123!"}'
```

### Test User 3 Login (Mohammed Ali - Multiple Lands)
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"7654321098","password":"TestUser789@"}'
```

### Verify Database Contents
```bash
# Using MongoDB shell
mongosh
use prf_technology
db.users.find().pretty()
db.users.countDocuments()
```

## Notes

- All passwords use strong complexity (uppercase, lowercase, numbers, symbols)
- Phone numbers follow Indian mobile format (10 digits)
- Survey numbers follow realistic state-specific patterns
- Each user represents a different agricultural region
- Land data includes both urban and rural locations

---

**Last Updated:** January 31, 2026  
**Script Location:** `backend/src/scripts/seed.ts`  
**Run Command:** `npm run seed`
