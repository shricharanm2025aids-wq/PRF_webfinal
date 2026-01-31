import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from '../models/User';
import { connectDatabase } from '../config/database';

// Load environment variables
dotenv.config();

// Interface for seed data with plain text password
interface SeedUser {
  phoneNumber: string;
  password: string;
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
  lands: Array<{
    state: string;
    city: string;
    surveyNumber: string;
    address?: string;
  }>;
  activeLandId?: string | null;
}

// Sample user data with diverse, realistic profiles
const seedUsers: SeedUser[] = [
  {
    phoneNumber: '9876543210',
    password: 'Farmer123!',
    personalDetails: {
      name: 'Rajesh Kumar',
      phoneNumber: '9876543210',
      age: '45',
      gender: 'male',
      state: 'Karnataka',
      city: 'Bangalore',
      surveyNumber: 'SY-789/2A',
      address: 'Plot 15, Devanahalli Village, Bangalore Rural'
    },
    lands: [
      {
        state: 'Karnataka',
        city: 'Bangalore',
        surveyNumber: 'SY-789/2A',
        address: 'Plot 15, Devanahalli Village, Bangalore Rural'
      },
      {
        state: 'Karnataka',
        city: 'Mysore',
        surveyNumber: 'SY-456/1B',
        address: 'Nanjangud Road, Mysore District'
      }
    ]
  },
  {
    phoneNumber: '8765432109',
    password: 'SecurePass456#',
    personalDetails: {
      name: 'Priya Sharma',
      phoneNumber: '8765432109',
      age: '38',
      gender: 'female',
      state: 'Punjab',
      city: 'Ludhiana',
      surveyNumber: 'PB-234/5C',
      address: 'Khasra 123, Village Raikot, Ludhiana'
    },
    lands: [
      {
        state: 'Punjab',
        city: 'Ludhiana',
        surveyNumber: 'PB-234/5C',
        address: 'Khasra 123, Village Raikot, Ludhiana'
      }
    ]
  },
  {
    phoneNumber: '7654321098',
    password: 'TestUser789@',
    personalDetails: {
      name: 'Mohammed Ali',
      phoneNumber: '7654321098',
      age: '52',
      gender: 'male',
      state: 'Maharashtra',
      city: 'Pune',
      surveyNumber: 'MH-567/8D',
      address: 'Hissa No. 45, Baramati Taluka, Pune'
    },
    lands: [
      {
        state: 'Maharashtra',
        city: 'Pune',
        surveyNumber: 'MH-567/8D',
        address: 'Hissa No. 45, Baramati Taluka, Pune'
      },
      {
        state: 'Maharashtra',
        city: 'Nashik',
        surveyNumber: 'MH-890/3E',
        address: 'Sinnar Road, Nashik District'
      },
      {
        state: 'Maharashtra',
        city: 'Satara',
        surveyNumber: 'MH-112/7F',
        address: 'Koregaon Village, Satara'
      }
    ]
  },
  {
    phoneNumber: '6543210987',
    password: 'Welcome2024$',
    personalDetails: {
      name: 'Lakshmi Devi',
      phoneNumber: '6543210987',
      age: '41',
      gender: 'female',
      state: 'Andhra Pradesh',
      city: 'Guntur',
      surveyNumber: 'AP-345/6G',
      address: 'Survey No. 78, Ponnur Mandal, Guntur'
    },
    lands: [
      {
        state: 'Andhra Pradesh',
        city: 'Guntur',
        surveyNumber: 'AP-345/6G',
        address: 'Survey No. 78, Ponnur Mandal, Guntur'
      }
    ]
  },
  {
    phoneNumber: '5432109876',
    password: 'Harvest2024%',
    personalDetails: {
      name: 'Suresh Patel',
      phoneNumber: '5432109876',
      age: '49',
      gender: 'male',
      state: 'Gujarat',
      city: 'Anand',
      surveyNumber: 'GJ-678/9H',
      address: 'Mogri Village, Anand District'
    },
    lands: [
      {
        state: 'Gujarat',
        city: 'Anand',
        surveyNumber: 'GJ-678/9H',
        address: 'Mogri Village, Anand District'
      },
      {
        state: 'Gujarat',
        city: 'Vadodara',
        surveyNumber: 'GJ-234/1I',
        address: 'Karjan Taluka, Vadodara'
      }
    ]
  },
  {
    phoneNumber: '4321098765',
    password: 'AgriTech123&',
    personalDetails: {
      name: 'Anita Reddy',
      phoneNumber: '4321098765',
      age: '36',
      gender: 'female',
      state: 'Telangana',
      city: 'Hyderabad',
      surveyNumber: 'TG-901/2J',
      address: 'Shamshabad Village, Ranga Reddy District'
    },
    lands: [
      {
        state: 'Telangana',
        city: 'Hyderabad',
        surveyNumber: 'TG-901/2J',
        address: 'Shamshabad Village, Ranga Reddy District'
      }
    ]
  },
  {
    phoneNumber: '3210987654',
    password: 'CropMonitor456*',
    personalDetails: {
      name: 'Vijay Singh',
      phoneNumber: '3210987654',
      age: '43',
      gender: 'male',
      state: 'Rajasthan',
      city: 'Jaipur',
      surveyNumber: 'RJ-456/3K',
      address: 'Khasra 567, Sanganer, Jaipur'
    },
    lands: [
      {
        state: 'Rajasthan',
        city: 'Jaipur',
        surveyNumber: 'RJ-456/3K',
        address: 'Khasra 567, Sanganer, Jaipur'
      },
      {
        state: 'Rajasthan',
        city: 'Ajmer',
        surveyNumber: 'RJ-789/4L',
        address: 'Pushkar Road, Ajmer District'
      }
    ]
  },
  {
    phoneNumber: '2109876543',
    password: 'SmartFarm789(',
    personalDetails: {
      name: 'Kavita Nair',
      phoneNumber: '2109876543',
      age: '39',
      gender: 'female',
      state: 'Kerala',
      city: 'Kochi',
      surveyNumber: 'KL-123/5M',
      address: 'Ernakulam Village, Kochi'
    },
    lands: [
      {
        state: 'Kerala',
        city: 'Kochi',
        surveyNumber: 'KL-123/5M',
        address: 'Ernakulam Village, Kochi'
      }
    ]
  },
  {
    phoneNumber: '1098765432',
    password: 'FieldData2024)',
    personalDetails: {
      name: 'Amit Desai',
      phoneNumber: '1098765432',
      age: '47',
      gender: 'male',
      state: 'Tamil Nadu',
      city: 'Coimbatore',
      surveyNumber: 'TN-890/6N',
      address: 'Pollachi Road, Coimbatore District'
    },
    lands: [
      {
        state: 'Tamil Nadu',
        city: 'Coimbatore',
        surveyNumber: 'TN-890/6N',
        address: 'Pollachi Road, Coimbatore District'
      },
      {
        state: 'Tamil Nadu',
        city: 'Salem',
        surveyNumber: 'TN-345/7O',
        address: 'Attur Taluk, Salem'
      }
    ]
  },
  {
    phoneNumber: '9012345678',
    password: 'Precision2024+',
    personalDetails: {
      name: 'Deepa Iyer',
      phoneNumber: '9012345678',
      age: '34',
      gender: 'female',
      state: 'Uttar Pradesh',
      city: 'Lucknow',
      surveyNumber: 'UP-567/8P',
      address: 'Khasra 234, Mohanlalganj, Lucknow'
    },
    lands: [
      {
        state: 'Uttar Pradesh',
        city: 'Lucknow',
        surveyNumber: 'UP-567/8P',
        address: 'Khasra 234, Mohanlalganj, Lucknow'
      }
    ]
  }
];

// Hash password using bcrypt (matching the application's auth logic)
const hashPassword = async (plainPassword: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPassword, salt);
};

// Seed the database
const seedDatabase = async (): Promise<void> => {
  try {
    console.log('🌱 Starting database seeding process...\n');

    // Connect to database
    await connectDatabase();

    if (!mongoose.connection.readyState) {
      throw new Error('Database connection failed');
    }

    console.log('✅ Database connected successfully\n');

    // Clear existing users (optional - remove if you want to keep existing data)
    console.log('🗑️  Clearing existing users...');
    const deleteResult = await User.deleteMany({});
    console.log(`   Deleted ${deleteResult.deletedCount} existing user(s)\n`);

    // Prepare users with hashed passwords
    console.log('🔐 Hashing passwords...');
    const usersToInsert = await Promise.all(
      seedUsers.map(async (userData) => {
        const hashedPassword = await hashPassword(userData.password);
        return {
          phoneNumber: userData.phoneNumber,
          password: hashedPassword,
          personalDetails: userData.personalDetails,
          lands: userData.lands,
          activeLandId: userData.lands.length > 0 ? null : null,
          isAuthenticated: false,
          lastUpdated: new Date()
        };
      })
    );
    console.log(`   Hashed ${usersToInsert.length} passwords successfully\n`);

    // Insert users into database
    console.log('📥 Inserting users into database...');
    const insertedUsers = await User.insertMany(usersToInsert);
    console.log(`   Inserted ${insertedUsers.length} users successfully\n`);

    // Display credentials for testing
    console.log('═══════════════════════════════════════════════════════════════');
    console.log('✨ DATABASE SEEDING COMPLETED SUCCESSFULLY! ✨');
    console.log('═══════════════════════════════════════════════════════════════\n');
    console.log('📋 LOGIN CREDENTIALS FOR TESTING:\n');
    console.log('Use these credentials to log into the application:\n');

    seedUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.personalDetails?.name || 'User ' + (index + 1)}`);
      console.log(`   Phone Number: ${user.phoneNumber}`);
      console.log(`   Password:     ${user.password}`);
      console.log(`   State:        ${user.personalDetails?.state || 'N/A'}`);
      console.log(`   City:         ${user.personalDetails?.city || 'N/A'}`);
      console.log(`   Lands:        ${user.lands.length} land(s)`);
      console.log('');
    });

    console.log('═══════════════════════════════════════════════════════════════');
    console.log('💡 TIP: Copy any phone number and password above to test login');
    console.log('═══════════════════════════════════════════════════════════════\n');

    // Verify passwords work (test one)
    console.log('🧪 Verification: Testing password hash comparison...');
    const testUser = await User.findOne({ phoneNumber: seedUsers[0].phoneNumber });
    if (testUser) {
      const isMatch = await bcrypt.compare(seedUsers[0].password, testUser.password);
      console.log(`   Password verification for ${seedUsers[0].personalDetails?.name}: ${isMatch ? '✅ PASS' : '❌ FAIL'}\n`);
    }

  } catch (error: any) {
    console.error('❌ Error seeding database:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed\n');
    process.exit(0);
  }
};

// Execute seeding
seedDatabase();
