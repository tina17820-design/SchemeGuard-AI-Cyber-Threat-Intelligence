const Detection = require('../models/Detection');
const detectionService = require('../services/detectionService');

exports.analyze = async (req, res, next) => {
  try {
    const { input, type } = req.body;

    if (!input || !type) {
      return res.status(400).json({ success: false, message: 'Please provide input and type (url/message/job/scheme)', data: null });
    }

    const analysisResult = detectionService.analyzeInput(input, type);

    const detection = await Detection.create({
      userId: req.user.id,
      input,
      type,
      result: analysisResult.result,
      score: analysisResult.score,
      confidence: analysisResult.confidence,
      reasons: analysisResult.reasons,
      summary: analysisResult.summary
    });

    res.status(200).json({
      success: true,
      message: 'Analysis completed successfully',
      data: detection
    });
  } catch (err) {
    next(err);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    const { search, result, sortBy, type } = req.query;
    let query = { userId: req.user.id };

    if (result && result !== 'ALL') query.result = result;
    if (type && type !== 'ALL') query.type = type;
    if (search) query.input = { $regex: search, $options: 'i' };

    let sortObj = { createdAt: -1 };
    if (sortBy === 'oldest') sortObj = { createdAt: 1 };
    if (sortBy === 'highestScore') sortObj = { score: -1 };
    
    const detections = await Detection.find(query).sort(sortObj);

    res.status(200).json({
      success: true,
      message: 'History fetched successfully',
      data: detections
    });
  } catch (err) {
    next(err);
  }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    const total = await Detection.countDocuments({ userId: req.user.id });
    const fakeCount = await Detection.countDocuments({ userId: req.user.id, result: 'FAKE' });
    const suspiciousCount = await Detection.countDocuments({ userId: req.user.id, result: 'SUSPICIOUS' });
    const genuineCount = await Detection.countDocuments({ userId: req.user.id, result: 'GENUINE' });
    
    const urlCount = await Detection.countDocuments({ userId: req.user.id, type: 'url' });
    const messageCount = await Detection.countDocuments({ userId: req.user.id, type: 'message' });
    const jobCount = await Detection.countDocuments({ userId: req.user.id, type: 'job' });
    const schemeCount = await Detection.countDocuments({ userId: req.user.id, type: 'scheme' });

    res.status(200).json({
      success: true,
      message: 'Analytics fetched successfully',
      data: {
        total,
        fakeCount,
        suspiciousCount,
        genuineCount,
        typeCounts: { url: urlCount, message: messageCount, job: jobCount, scheme: schemeCount }
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getFeed = async (req, res, next) => {
  try {
    const feed = await Detection.find({ result: { $in: ['FAKE', 'SUSPICIOUS'] } })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      message: 'Global feed fetched successfully',
      data: feed
    });
  } catch (err) {
    next(err);
  }
};

exports.toggleBookmark = async (req, res, next) => {
  try {
    const detection = await Detection.findOne({ _id: req.params.id, userId: req.user.id });
    if (!detection) {
      return res.status(404).json({ success: false, message: 'Detection not found', data: null });
    }

    detection.bookmarked = !detection.bookmarked;
    await detection.save();

    res.status(200).json({
      success: true,
      message: 'Bookmark toggled',
      data: detection
    });
  } catch (err) {
    next(err);
  }
};
