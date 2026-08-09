const User = require('../models/User');
const Detection = require('../models/Detection');

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: users
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found', data: null });
    }
    
    // Also delete all their detections
    await Detection.deleteMany({ userId: user._id });
    await user.deleteOne();

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: null
    });
  } catch (err) {
    next(err);
  }
};

exports.getAdminStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDetections = await Detection.countDocuments();
    const totalFake = await Detection.countDocuments({ result: 'FAKE' });
    const totalReal = await Detection.countDocuments({ result: 'REAL' });

    res.status(200).json({
      success: true,
      message: 'Admin stats fetched successfully',
      data: {
        totalUsers,
        totalDetections,
        totalFake,
        totalReal
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getHighRiskSchemes = async (req, res, next) => {
  try {
    const schemes = await Detection.find({ result: 'FAKE', score: { $gte: 80 } })
      .populate('userId', 'name email')
      .sort({ score: -1 })
      .limit(50);
      
    res.status(200).json({
      success: true,
      message: 'High risk schemes fetched successfully',
      data: schemes
    });
  } catch (err) {
    next(err);
  }
};
