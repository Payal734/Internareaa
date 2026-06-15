const Internship = require('../models/Internship');

// @desc    Get all internships
// @route   GET /api/internships
const getInternships = async (req, res) => {
  try {
    const { location, internshipType, search } = req.query;
    const filter = { status: 'active' };

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (internshipType) filter.internshipType = internshipType;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const internships = await Internship.find(filter)
      .populate('company', 'companyName logo website')
      .sort({ createdAt: -1 });

    res.json({ success: true, message: 'Internships fetched successfully', data: internships });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single internship
// @route   GET /api/internships/:id
const getInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id).populate('company', 'companyName logo website address email');
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });
    res.json({ success: true, message: 'Internship fetched successfully', data: internship });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create internship
// @route   POST /api/internships
const createInternship = async (req, res) => {
  try {
    const { title, company, duration, stipend, location, description, skills, internshipType } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Internship title is required' });

    const skillsArray = typeof skills === 'string' ? skills.split(',').map((s) => s.trim()) : skills;

    const internship = await Internship.create({ title, company, duration, stipend, location, description, skills: skillsArray, internshipType });
    res.status(201).json({ success: true, message: 'Internship created successfully', data: internship });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update internship
// @route   PUT /api/internships/:id
const updateInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    if (req.body.skills && typeof req.body.skills === 'string') {
      req.body.skills = req.body.skills.split(',').map((s) => s.trim());
    }

    const updated = await Internship.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, message: 'Internship updated successfully', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete internship
// @route   DELETE /api/internships/:id
const deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) return res.status(404).json({ success: false, message: 'Internship not found' });

    await internship.deleteOne();
    res.json({ success: true, message: 'Internship deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getInternships, getInternship, createInternship, updateInternship, deleteInternship };
