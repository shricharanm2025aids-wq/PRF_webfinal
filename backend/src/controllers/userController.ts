import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { User } from '../models/User';

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        phoneNumber: user.phoneNumber,
        personalDetails: user.personalDetails,
        lands: user.lands,
        activeLandId: user.activeLandId,
        lastUpdated: user.lastUpdated
      }
    });
  } catch (error: any) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching profile',
      error: error.message 
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const userId = (req as any).user?.id;
    const { personalDetails } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
      return;
    }

    // Update personal details
    if (personalDetails) {
      user.personalDetails = {
        ...user.personalDetails,
        ...personalDetails
      };
    }

    user.lastUpdated = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        personalDetails: user.personalDetails,
        lastUpdated: user.lastUpdated
      }
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while updating profile',
      error: error.message 
    });
  }
};

// @desc    Get dashboard data
// @route   GET /api/dashboard
// @access  Private
export const getDashboardData = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;

    const user = await User.findById(userId).select('-password');
    if (!user) {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
      return;
    }

    const activeLand = user.activeLandId !== null && user.lands[parseInt(user.activeLandId)]
      ? user.lands[parseInt(user.activeLandId)]
      : null;

    // Mock dashboard data (in production, this would come from sensors/analytics)
    const dashboardData = {
      user: {
        phoneNumber: user.phoneNumber,
        personalDetails: user.personalDetails
      },
      activeLand: activeLand,
      hasActiveLand: activeLand !== null,
      metrics: {
        cropHealth: {
          status: 'Good',
          trend: '+5%',
          description: 'Healthy crop growth detected'
        },
        soilMoisture: {
          value: '72%',
          status: 'Optimal',
          trend: '-2%'
        },
        weather: {
          temperature: '28°C',
          condition: 'Partly Cloudy',
          rainfall: '5mm'
        },
        irrigation: {
          status: 'Scheduled',
          nextCycle: '2 hours',
          waterUsage: '450L'
        }
      },
      alerts: [
        {
          id: '1',
          severity: 'high',
          title: 'Drought Risk Alert',
          message: 'Low rainfall predicted for next 2 weeks. Consider irrigation.',
          time: '2 hours ago',
          mutable: false
        },
        {
          id: '2',
          severity: 'medium',
          title: 'Pest Detection Warning',
          message: 'Increased pest activity detected in nearby areas.',
          time: '5 hours ago',
          mutable: true
        },
        {
          id: '3',
          severity: 'low',
          title: 'Fertilizer Recommendation',
          message: 'Optimal time for nitrogen application based on soil analysis.',
          time: '1 day ago',
          mutable: true
        }
      ],
      lastUpdated: user.lastUpdated
    };

    res.status(200).json({
      success: true,
      data: dashboardData
    });
  } catch (error: any) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching dashboard data',
      error: error.message 
    });
  }
};
