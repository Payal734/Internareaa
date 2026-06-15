const Application = require('../models/Application');

// @desc    Submit application (job / internship / course)
// @route   POST /api/applications
const submitApplication = async (req, res) => {
  try {
    const { type, title, fullName, email } = req.body;
    if (!type || !title || !fullName || !email) {
      return res.status(400).json({ success: false, message: 'type, title, fullName and email are required' });
    }
    const application = await Application.create(req.body);
    res.status(201).json({ success: true, message: 'Application submitted successfully', data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all applications (admin)
// @route   GET /api/applications
const getApplications = async (req, res) => {
  try {
    const filter = req.query.type ? { type: req.query.type } : {};
    const applications = await Application.find(filter).sort('-createdAt');
    res.json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { submitApplication, getApplications };
