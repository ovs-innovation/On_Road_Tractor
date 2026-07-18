import CompareHistory from '../models/CompareHistory.js';

// @desc    Get user compare history
// @route   GET /api/compare-history
// @access  Private
export const getCompareHistory = async (req, res) => {
  try {
    const history = await CompareHistory.find({ user: req.user._id })
      .populate({
        path: 'tractors',
        populate: { path: 'brand', select: 'name' }
      })
      .sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Save compared tractors to history
// @route   POST /api/compare-history
// @access  Private
export const saveCompareHistory = async (req, res) => {
  const { tractorIds } = req.body;

  if (!tractorIds || !Array.isArray(tractorIds) || tractorIds.length < 2) {
    return res.status(400).json({ message: 'Provide at least 2 tractor IDs to compare' });
  }

  try {
    // Check if duplicate history already exists for this user with exact same tractors
    const sortedIds = [...tractorIds].sort();
    const existing = await CompareHistory.find({ user: req.user._id });
    
    const isDuplicate = existing.some((hist) => {
      if (hist.tractors.length !== tractorIds.length) return false;
      const histSorted = hist.tractors.map(id => id.toString()).sort();
      return JSON.stringify(histSorted) === JSON.stringify(sortedIds);
    });

    if (isDuplicate) {
      return res.status(400).json({ message: 'Comparison already saved in history' });
    }

    const compareItem = new CompareHistory({
      user: req.user._id,
      tractors: tractorIds,
    });

    const saved = await compareItem.save();
    
    // Populate brand details before returning
    const populated = await CompareHistory.findById(saved._id).populate({
      path: 'tractors',
      populate: { path: 'brand', select: 'name' }
    });

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete compare history item
// @route   DELETE /api/compare-history/:id
// @access  Private
export const deleteCompareHistory = async (req, res) => {
  try {
    const item = await CompareHistory.findById(req.params.id);

    if (item) {
      if (item.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to delete this record' });
      }
      await item.deleteOne();
      res.json({ message: 'Comparison removed from history' });
    } else {
      res.status(404).json({ message: 'Compare history item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
