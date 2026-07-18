import User from '../models/User.js';
import Dealer from '../models/Dealer.js';
import Tractor from '../models/Tractor.js';
import Implement from '../models/Implement.js';
import Harvester from '../models/Harvester.js';
import Brand from '../models/Brand.js';
import Blog from '../models/Blog.js';
import News from '../models/News.js';
import Review from '../models/Review.js';
import Enquiry from '../models/Enquiry.js';
import LoanRequest from '../models/LoanRequest.js';
import InsuranceRequest from '../models/InsuranceRequest.js';
import Visitor from '../models/Visitor.js';

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getAdminStats = async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const currentMonthPrefix = todayStr.substring(0, 7); // YYYY-MM

    // Fetch counts in parallel for performance
    const [
      totalUsers,
      totalDealers,
      totalTractors,
      totalImplements,
      totalHarvesters,
      totalBrands,
      totalBlogs,
      totalNews,
      totalReviews,
      totalEnquiries,
      totalLoans,
      totalInsurance,
      todayVisitors,
      monthlyVisitors,
      latestEnquiries,
      latestUsers,
      recentReviews
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Dealer.countDocuments({}),
      Tractor.countDocuments({}),
      Implement.countDocuments({}),
      Harvester.countDocuments({}),
      Brand.countDocuments({}),
      Blog.countDocuments({}),
      News.countDocuments({}),
      Review.countDocuments({}),
      Enquiry.countDocuments({}),
      LoanRequest.countDocuments({}),
      InsuranceRequest.countDocuments({}),
      // Unique IPs today
      Visitor.countDocuments({ date: todayStr }),
      // Unique IPs this month
      Visitor.countDocuments({ date: { $regex: new RegExp('^' + currentMonthPrefix) } }),
      // Latest 5 enquiries
      Enquiry.find({})
        .populate('tractor', 'name')
        .populate('dealer', 'name')
        .sort({ createdAt: -1 })
        .limit(5),
      // Latest 5 users
      User.find({ role: 'user' })
        .select('-password')
        .sort({ createdAt: -1 })
        .limit(5),
      // Recent 5 reviews
      Review.find({})
        .populate('tractor', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    // Unique Categories Count
    const categories = await Tractor.distinct('category');
    const totalCategories = categories.length;

    res.json({
      counts: {
        totalUsers,
        totalDealers,
        totalTractors,
        totalImplements,
        totalHarvesters,
        totalBrands,
        totalCategories,
        totalBlogs,
        totalNews,
        totalReviews,
        totalEnquiries,
        totalLoanRequests: totalLoans,
        totalInsuranceRequests: totalInsurance,
        todayVisitors,
        monthlyVisitors
      },
      latestEnquiries,
      latestUsers,
      recentReviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
