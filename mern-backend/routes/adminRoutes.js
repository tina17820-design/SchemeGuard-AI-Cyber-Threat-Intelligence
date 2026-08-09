const express = require('express');
const { getAllUsers, deleteUser, getAdminStats, getHighRiskSchemes } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/stats', getAdminStats);
router.get('/high-risk', getHighRiskSchemes);

module.exports = router;
