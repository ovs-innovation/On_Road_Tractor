import InsuranceRequest from '../models/InsuranceRequest.js';
import Notification from '../models/Notification.js';

// @desc    Submit a new insurance request
// @route   POST /api/insurance
// @access  Public (or Private if logged in)
export const submitInsuranceRequest = async (req, res) => {
  const { name, email, phone, tractor, city, state, vehicleValue } = req.body;

  try {
    const insurance = new InsuranceRequest({
      user: req.user ? req.user._id : null,
      name,
      email,
      phone,
      tractor: tractor || null,
      city,
      state,
      vehicleValue: vehicleValue || null,
    });

    const createdInsurance = await insurance.save();

    // Create admin notification
    await Notification.create({
      title: 'New Insurance Enquiry',
      message: `New insurance request submitted by ${name} from ${city}, ${state}.`,
      type: 'insurance_requested',
      isAdminNotification: true,
    });

    res.status(201).json(createdInsurance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all insurance requests (admin)
// @route   GET /api/insurance
// @access  Private/Admin
export const getInsuranceRequests = async (req, res) => {
  try {
    const requests = await InsuranceRequest.find({})
      .populate('tractor', 'name slug')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get insurance requests submitted by the logged-in user
// @route   GET /api/insurance/my-insurance
// @access  Private
export const getUserInsuranceRequests = async (req, res) => {
  try {
    const requests = await InsuranceRequest.find({ user: req.user._id })
      .populate('tractor', 'name slug images')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update insurance request status (admin)
// @route   PUT /api/insurance/:id
// @access  Private/Admin
export const updateInsuranceStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const request = await InsuranceRequest.findById(req.params.id);

    if (request) {
      request.status = status || request.status;
      const updatedRequest = await request.save();

      // Create notification for the user if associated
      if (request.user) {
        await Notification.create({
          recipient: request.user,
          title: `Insurance Application Update`,
          message: `Your insurance application status is now ${request.status.toUpperCase()}.`,
          type: 'insurance_status_update',
        });
      }

      res.json(updatedRequest);
    } else {
      res.status(404).json({ message: 'Insurance request not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete insurance request (admin)
// @route   DELETE /api/insurance/:id
// @access  Private/Admin
export const deleteInsuranceRequest = async (req, res) => {
  try {
    const request = await InsuranceRequest.findById(req.params.id);

    if (request) {
      await request.deleteOne();
      res.json({ message: 'Insurance request removed' });
    } else {
      res.status(404).json({ message: 'Insurance request not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
