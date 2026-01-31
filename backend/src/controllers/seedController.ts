import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';

// Sample user data - same as seed.ts
const seedUsers = [
  {
    phoneNumber: '9876543210',
    password: 'Farmer123!',
    personalDetails: {
      name: 'Rajesh Kumar',
      phoneNumber: '9876543210',
      age: '45',
      gender: 'male' as const,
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
      gender: 'female' as const,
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
      gender: 'male' as const,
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
      gender: 'female' as const,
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
      gender: 'male' as const,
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
      gender: 'female' as const,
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
      gender: 'male' as const,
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
      gender: 'female' as const,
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
      gender: 'male' as const,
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
      gender: 'female' as const,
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

export const seedDatabase = async (req: Request, res: Response): Promise<void> => {
  try {
    console.log('🌱 Starting database seeding via API...');

    // Clear existing users
    const deleteResult = await User.deleteMany({});
    console.log(`Deleted ${deleteResult.deletedCount} existing user(s)`);

    // Hash passwords and create users
    const usersToInsert = await Promise.all(
      seedUsers.map(async (userData) => {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(userData.password, salt);
        
        return {
          phoneNumber: userData.phoneNumber,
          password: hashedPassword,
          personalDetails: userData.personalDetails,
          lands: userData.lands,
          activeLandId: null,
          isAuthenticated: false,
          lastUpdated: new Date()
        };
      })
    );

    // Insert users
    const insertedUsers = await User.insertMany(usersToInsert);
    console.log(`Inserted ${insertedUsers.length} users successfully`);

    // Test password verification
    const testUser = await User.findOne({ phoneNumber: seedUsers[0].phoneNumber });
    let passwordVerified = false;
    if (testUser) {
      passwordVerified = await bcrypt.compare(seedUsers[0].password, testUser.password);
    }

    // Return success with credentials
    res.status(200).json({
      success: true,
      message: 'Database seeded successfully',
      statistics: {
        deleted: deleteResult.deletedCount,
        inserted: insertedUsers.length,
        passwordVerified
      },
      credentials: seedUsers.map(u => ({
        name: u.personalDetails.name,
        phoneNumber: u.phoneNumber,
        password: u.password,
        state: u.personalDetails.state,
        lands: u.lands.length
      }))
    });

    // Log to console as well
    console.log('\n═══════════════════════════════════════════════════════════════');
    console.log('✨ DATABASE SEEDED VIA API');
    console.log('═══════════════════════════════════════════════════════════════\n');
    seedUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.personalDetails.name}`);
      console.log(`   Phone: ${user.phoneNumber} | Password: ${user.password}`);
    });
    console.log('\n═══════════════════════════════════════════════════════════════\n');

  } catch (error: any) {
    console.error('❌ Seeding error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to seed database',
      error: error.message
    });
  }
};
