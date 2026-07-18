import Enquiry from '../models/Enquiry.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import Tractor from '../models/Tractor.js';

// @desc    Submit a new enquiry
// @route   POST /api/enquiries
// @access  Public / Private (if logged in)
export const submitEnquiry = async (req, res) => {
  const { name, email, phone, query, tractor, dealer, type, city, state } = req.body;

  try {
    // Resolve user reference if logged in or search by email
    let userId = req.user ? req.user._id : null;
    if (!userId && email) {
      const userExists = await User.findOne({ email });
      if (userExists) {
        userId = userExists._id;
      }
    }

    const enquiry = new Enquiry({
      name,
      email,
      phone,
      query,
      tractor: tractor || null,
      dealer: dealer || null,
      type: type || 'general',
      user: userId,
      city: city || '',
      state: state || '',
    });

    const createdEnquiry = await enquiry.save();

    // Fetch tractor details for descriptive notification
    let tractorName = 'general query';
    if (tractor) {
      const t = await Tractor.findById(tractor);
      if (t) tractorName = t.name;
    }

    // Trigger admin notification
    await Notification.create({
      title: 'New Enquiry Received',
      message: `New enquiry (${type}) received from ${name} about ${tractorName}.`,
      type: 'enquiry_received',
      isAdminNotification: true,
    });

    res.status(201).json(createdEnquiry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all enquiries (admin)
// @route   GET /api/enquiries
// @access  Private/Admin
export const getEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find({})
      .populate('tractor', 'name slug')
      .populate('dealer', 'name city state')
      .sort({ createdAt: -1 });
    res.json(enquiries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update enquiry status (admin)
// @route   PUT /api/enquiries/:id
// @access  Private/Admin
export const updateEnquiryStatus = async (req, res) => {
  const { status, assignedStaff, notes } = req.body;

  try {
    const enquiry = await Enquiry.findById(req.params.id);

    if (enquiry) {
      enquiry.status = status !== undefined ? status : enquiry.status;
      enquiry.assignedStaff = assignedStaff !== undefined ? assignedStaff : enquiry.assignedStaff;
      enquiry.notes = notes !== undefined ? notes : enquiry.notes;

      const updatedEnquiry = await enquiry.save();

      // Notify the user if enquiry is associated with a user
      if (enquiry.user) {
        await Notification.create({
          recipient: enquiry.user,
          title: `Enquiry Updated`,
          message: `Your enquiry status has been updated to: ${enquiry.status.toUpperCase()}.`,
          type: 'enquiry_status_update',
        });
      }

      res.json(updatedEnquiry);
    } else {
      res.status(404).json({ message: 'Enquiry not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete enquiry (admin)
// @route   DELETE /api/enquiries/:id
// @access  Private/Admin
export const deleteEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);

    if (enquiry) {
      await enquiry.deleteOne();
      res.json({ message: 'Enquiry removed' });
    } else {
      res.status(404).json({ message: 'Enquiry not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user's enquiries
// @route   GET /api/enquiries/my-enquiries
// @access  Private
export const getMyEnquiries = async (req, res) => {
  try {
    // Return enquiries matching either logged in user id or user email
    const enquiries = await Enquiry.find({
      $or: [
        { user: req.user._id },
        { email: req.user.email }
      ]
    })
      .populate('tractor', 'name slug images')
      .populate('dealer', 'name city state')
      .sort({ createdAt: -1 });

    res.json(enquiries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
