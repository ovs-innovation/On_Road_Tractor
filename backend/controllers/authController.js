import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Enquiry from '../models/Enquiry.js';
import LoanRequest from '../models/LoanRequest.js';
import InsuranceRequest from '../models/InsuranceRequest.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'onroadtractor_jwt_secret_key_987654321_secure', {
    expiresIn: '7d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, phone, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        token: generateToken(user._id),
        wishlist: user.wishlist,
        compareList: user.compareList,
        savedDealers: user.savedDealers,
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('wishlist')
      .populate('compareList')
      .populate('savedDealers');

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profilePhoto: user.profilePhoto,
        state: user.state,
        city: user.city,
        address: user.address,
        pincode: user.pincode,
        wishlist: user.wishlist,
        compareList: user.compareList,
        savedDealers: user.savedDealers,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Sync guest wishlist to user profile after login
// @route   POST /api/auth/sync-wishlist
// @access  Private
export const syncWishlist = async (req, res) => {
  const { wishlistIds } = req.body; // array of IDs

  try {
    const user = await User.findById(req.user._id);

    if (user) {
      // Merge unique values
      const merged = Array.from(new Set([...user.wishlist.map(id => id.toString()), ...wishlistIds]));
      user.wishlist = merged;
      await user.save();
      const updatedUser = await User.findById(req.user._id).populate('wishlist');
      res.json({ wishlist: updatedUser.wishlist });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add/Remove tractor from wishlist
// @route   POST /api/auth/wishlist
// @access  Private
export const toggleWishlist = async (req, res) => {
  const { tractorId } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const index = user.wishlist.indexOf(tractorId);
    if (index > -1) {
      user.wishlist.splice(index, 1); // remove
    } else {
      user.wishlist.push(tractorId); // add
    }

    await user.save();
    res.json({ wishlist: user.wishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle saved dealer
// @route   POST /api/auth/save-dealer
// @access  Private
export const toggleSaveDealer = async (req, res) => {
  const { dealerId } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const index = user.savedDealers.indexOf(dealerId);
    if (index > -1) {
      user.savedDealers.splice(index, 1);
    } else {
      user.savedDealers.push(dealerId);
    }

    await user.save();
    res.json({ savedDealers: user.savedDealers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.phone = req.body.phone || user.phone;
      user.profilePhoto = req.body.profilePhoto !== undefined ? req.body.profilePhoto : user.profilePhoto;
      user.state = req.body.state !== undefined ? req.body.state : user.state;
      user.city = req.body.city !== undefined ? req.body.city : user.city;
      user.address = req.body.address !== undefined ? req.body.address : user.address;
      user.pincode = req.body.pincode !== undefined ? req.body.pincode : user.pincode;

      if (req.body.password) {
        user.password = req.body.password; // pre('save') hook encrypts it
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        profilePhoto: updatedUser.profilePhoto,
        state: updatedUser.state,
        city: updatedUser.city,
        address: updatedUser.address,
        pincode: updatedUser.pincode,
        wishlist: updatedUser.wishlist,
        compareList: updatedUser.compareList,
        savedDealers: updatedUser.savedDealers,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add tractor to recently viewed list
// @route   POST /api/auth/recently-viewed
// @access  Private
export const addToRecentlyViewed = async (req, res) => {
  const { tractorId } = req.body;

  if (!tractorId) {
    return res.status(400).json({ message: 'Tractor ID required' });
  }

  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Remove if already exists to push to front
    const index = user.recentlyViewed.indexOf(tractorId);
    if (index > -1) {
      user.recentlyViewed.splice(index, 1);
    }

    user.recentlyViewed.unshift(tractorId); // insert at beginning

    // Limit to 10
    if (user.recentlyViewed.length > 10) {
      user.recentlyViewed = user.recentlyViewed.slice(0, 10);
    }

    await user.save();
    res.json({ recentlyViewed: user.recentlyViewed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get recently viewed tractors
// @route   GET /api/auth/recently-viewed
// @access  Private
export const getRecentlyViewed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'recentlyViewed',
      populate: { path: 'brand', select: 'name' }
    });
    if (user) {
      res.json(user.recentlyViewed);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user dashboard stats
// @route   GET /api/auth/dashboard-stats
// @access  Private
export const getUserDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const email = req.user.email;

    const [enquiriesCount, loansCount, insuranceCount] = await Promise.all([
      Enquiry.countDocuments({ email: email }), // Match email
      LoanRequest.countDocuments({ user: userId }),
      InsuranceRequest.countDocuments({ user: userId }),
    ]);

    // Wishlist and compare counts are inside user object
    const user = await User.findById(userId);

    res.json({
      enquiriesCount,
      wishlistCount: user.wishlist ? user.wishlist.length : 0,
      compareCount: user.compareList ? user.compareList.length : 0,
      loanRequestsCount: loansCount,
      insuranceRequestsCount: insuranceCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
