import Review from '../models/Review.js';
import Tractor from '../models/Tractor.js';
import Notification from '../models/Notification.js';

// @desc    Submit a new review
// @route   POST /api/reviews
// @access  Public / Private (if logged in)
export const submitReview = async (req, res) => {
  const { name, rating, comment, tractor, images, avatar } = req.body;

  try {
    let tractorObj = null;
    if (tractor) {
      tractorObj = await Tractor.findById(tractor);
    }

    const review = new Review({
      name: req.user ? req.user.name : name,
      avatar: req.user ? (req.user.profilePhoto || avatar) : avatar,
      rating,
      comment,
      tractor: tractor || null,
      user: req.user ? req.user._id : null,
      images: images || [],
      approved: false, // Default is false, admin must approve
    });

    const createdReview = await review.save();

    // Create admin notification
    await Notification.create({
      title: 'New Review Submitted',
      message: `A new review has been submitted for ${tractorObj ? tractorObj.name : 'general'} by ${review.name}. Approval required.`,
      type: 'review_submitted',
      isAdminNotification: true,
    });

    res.status(201).json(createdReview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews
// @route   GET /api/reviews
// @access  Public (Only approved), Private/Admin (All reviews)
export const getReviews = async (req, res) => {
  const { tractor, all } = req.query;

  try {
    let query = {};
    
    // If not admin, or if 'all' parameter is not requested/authorized, show only approved reviews
    const isAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'super_admin');
    if (!isAdmin || all !== 'true') {
      query.approved = true;
    }

    if (tractor) {
      query.tractor = tractor;
    }

    const reviews = await Review.find(query)
      .populate('tractor', 'name slug images')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's reviews
// @route   GET /api/reviews/my-reviews
// @access  Private
export const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ user: req.user._id })
      .populate('tractor', 'name slug images')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Reject review (admin)
// @route   PUT /api/reviews/:id/approve
// @access  Private/Admin
export const approveReview = async (req, res) => {
  const { approved } = req.body;

  try {
    const review = await Review.findById(req.params.id);

    if (review) {
      review.approved = approved !== undefined ? approved : true;
      const updatedReview = await review.save();

      // Recalculate average rating for tractor if linked
      if (review.tractor && review.approved) {
        const reviews = await Review.find({ tractor: review.tractor, approved: true });
        const count = reviews.length;
        const average = count > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 4.5;
        
        await Tractor.findByIdAndUpdate(review.tractor, {
          rating: average,
          reviewsCount: count
        });
      }

      // Notify the user if review is approved and associated with a user
      if (review.user) {
        await Notification.create({
          recipient: review.user,
          title: `Review Approved`,
          message: `Your review for tractor model has been approved and published!`,
          type: 'review_approved',
        });
      }

      res.json(updatedReview);
    } else {
      res.status(404).json({ message: 'Review not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private/Admin
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (review) {
      const tractorId = review.tractor;
      await review.deleteOne();

      // Recalculate average rating for tractor if linked
      if (tractorId) {
        const reviews = await Review.find({ tractor: tractorId, approved: true });
        const count = reviews.length;
        const average = count > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / count : 4.5;
        
        await Tractor.findByIdAndUpdate(tractorId, {
          rating: average,
          reviewsCount: count
        });
      }

      res.json({ message: 'Review removed' });
    } else {
      res.status(404).json({ message: 'Review not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
