import Dealer from '../models/Dealer.js';

// @desc    Get all dealers with state and city filter
// @route   GET /api/dealers
// @access  Public
export const getDealers = async (req, res) => {
  try {
    const { state, city } = req.query;
    const filter = { status: 'active' };

    if (state) filter.state = new RegExp(`^${state}$`, 'i');
    if (city) filter.city = new RegExp(`^${city}$`, 'i');

    const dealers = await Dealer.find(filter).sort({ name: 1 });
    res.json(dealers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get state and city lists for filters
// @route   GET /api/dealers/locations
// @access  Public
export const getDealerLocations = async (req, res) => {
  try {
    const states = await Dealer.distinct('state', { status: 'active' });
    const cities = await Dealer.distinct('city', { status: 'active' });
    res.json({ states, cities });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a dealer
// @route   POST /api/dealers
// @access  Private/Admin
export const createDealer = async (req, res) => {
  const { name, logo, address, city, state, phone, whatsapp, email, locationMap, gallery, workingHours } = req.body;

  try {
    const dealer = new Dealer({
      name,
      logo,
      address,
      city,
      state,
      phone,
      whatsapp,
      email,
      locationMap,
      gallery,
      workingHours,
    });

    const createdDealer = await dealer.save();
    res.status(201).json(createdDealer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a dealer
// @route   PUT /api/dealers/:id
// @access  Private/Admin
export const updateDealer = async (req, res) => {
  try {
    const dealer = await Dealer.findById(req.params.id);

    if (dealer) {
      dealer.name = req.body.name || dealer.name;
      dealer.logo = req.body.logo || dealer.logo;
      dealer.address = req.body.address || dealer.address;
      dealer.city = req.body.city || dealer.city;
      dealer.state = req.body.state || dealer.state;
      dealer.phone = req.body.phone || dealer.phone;
      dealer.whatsapp = req.body.whatsapp || dealer.whatsapp;
      dealer.email = req.body.email || dealer.email;
      dealer.locationMap = req.body.locationMap || dealer.locationMap;
      dealer.gallery = req.body.gallery || dealer.gallery;
      dealer.workingHours = req.body.workingHours || dealer.workingHours;
      dealer.status = req.body.status || dealer.status;

      const updatedDealer = await dealer.save();
      res.json(updatedDealer);
    } else {
      res.status(404).json({ message: 'Dealer not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a dealer
// @route   DELETE /api/dealers/:id
// @access  Private/Admin
export const deleteDealer = async (req, res) => {
  try {
    const dealer = await Dealer.findById(req.params.id);

    if (dealer) {
      await dealer.deleteOne();
      res.json({ message: 'Dealer removed' });
    } else {
      res.status(404).json({ message: 'Dealer not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
