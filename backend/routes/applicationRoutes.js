const express = require('express');
const router = express.Router();
const { submitApplication, getApplications } = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.post('/', submitApplication);
router.get('/', protect, adminOnly, getApplications);

module.exports = router;
