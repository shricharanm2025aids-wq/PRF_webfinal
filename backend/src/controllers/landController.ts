import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import { User } from '../models/User';

// @desc    Get all lands for a user
// @route   GET /api/lands
// @access  Private
export const getLands = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;

    const user = await User.findById(userId);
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
        lands: user.lands,
        activeLandId: user.activeLandId
      }
    });
  } catch (error: any) {
    console.error('Get lands error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching lands',
      error: error.message 
    });
  }
};

// @desc    Add a new land
// @route   POST /api/lands
// @access  Private
export const addLand = async (req: Request, res: Response): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ success: false, errors: errors.array() });
      return;
    }

    const userId = (req as any).user?.id;
    const { state, city, surveyNumber, address, latitude, longitude } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
      return;
    }

    const newLand = {
      state,
      city,
      surveyNumber,
      address,
      ...(latitude !== undefined && latitude !== null && latitude !== '' ? { latitude: parseFloat(latitude) } : {}),
      ...(longitude !== undefined && longitude !== null && longitude !== '' ? { longitude: parseFloat(longitude) } : {})
    };

    user.lands.push(newLand);
    
    // If no active land, set this as active
    if (!user.activeLandId && user.lands.length === 1) {
      user.activeLandId = (user.lands.length - 1).toString();
    }
    
    user.lastUpdated = new Date();
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Land added successfully',
      data: {
        land: user.lands[user.lands.length - 1],
        landId: (user.lands.length - 1).toString()
      }
    });
  } catch (error: any) {
    console.error('Add land error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while adding land',
      error: error.message 
    });
  }
};

// @desc    Update a land
// @route   PUT /api/lands/:landIndex
// @access  Private
export const updateLand = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    const landIndex = parseInt(req.params.landIndex);
    const { state, city, surveyNumber, address, latitude, longitude } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
      return;
    }

    if (landIndex < 0 || landIndex >= user.lands.length) {
      res.status(404).json({ 
        success: false, 
        message: 'Land not found' 
      });
      return;
    }

    user.lands[landIndex] = {
      state: state || user.lands[landIndex].state,
      city: city || user.lands[landIndex].city,
      surveyNumber: surveyNumber || user.lands[landIndex].surveyNumber,
      address: address || user.lands[landIndex].address,
      latitude: latitude !== undefined ? parseFloat(latitude) : user.lands[landIndex].latitude,
      longitude: longitude !== undefined ? parseFloat(longitude) : user.lands[landIndex].longitude
    };

    user.lastUpdated = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Land updated successfully',
      data: {
        land: user.lands[landIndex]
      }
    });
  } catch (error: any) {
    console.error('Update land error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while updating land',
      error: error.message 
    });
  }
};

// @desc    Delete a land
// @route   DELETE /api/lands/:landIndex
// @access  Private
export const deleteLand = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    const landIndex = parseInt(req.params.landIndex);

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
      return;
    }

    if (landIndex < 0 || landIndex >= user.lands.length) {
      res.status(404).json({ 
        success: false, 
        message: 'Land not found' 
      });
      return;
    }

    user.lands.splice(landIndex, 1);

    // Update active land if deleted
    if (user.activeLandId === landIndex.toString()) {
      user.activeLandId = user.lands.length > 0 ? '0' : null;
    } else if (user.activeLandId && parseInt(user.activeLandId) > landIndex) {
      user.activeLandId = (parseInt(user.activeLandId) - 1).toString();
    }

    user.lastUpdated = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Land deleted successfully',
      data: {
        lands: user.lands,
        activeLandId: user.activeLandId
      }
    });
  } catch (error: any) {
    console.error('Delete land error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while deleting land',
      error: error.message 
    });
  }
};

// @desc    Set active land
// @route   PUT /api/lands/active/:landIndex
// @access  Private
export const setActiveLand = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.id;
    const landIndex = parseInt(req.params.landIndex);

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
      return;
    }

    if (landIndex < 0 || landIndex >= user.lands.length) {
      res.status(404).json({ 
        success: false, 
        message: 'Land not found' 
      });
      return;
    }

    user.activeLandId = landIndex.toString();
    user.lastUpdated = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Active land updated successfully',
      data: {
        activeLandId: user.activeLandId,
        activeLand: user.lands[landIndex]
      }
    });
  } catch (error: any) {
    console.error('Set active land error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while setting active land',
      error: error.message 
    });
  }
};
