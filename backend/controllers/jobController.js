const Job = require('../models/Job');

// @desc    Get all jobs
// @route   GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const { location, experience, jobType, search } = req.query;
    const filter = { status: 'active' };

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (experience) filter.experience = { $regex: experience, $options: 'i' };
    if (jobType) filter.jobType = jobType;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const jobs = await Job.find(filter)
      .populate('company', 'companyName logo website')
      .sort({ createdAt: -1 });

    res.json({ success: true, message: 'Jobs fetched successfully', data: jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
const getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('company', 'companyName logo website address email');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, message: 'Job fetched successfully', data: job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create job
// @route   POST /api/jobs
const createJob = async (req, res) => {
  try {
    const { title, company, location, salary, experience, skills, description, jobType } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Job title is required' });

    const skillsArray = typeof skills === 'string' ? skills.split(',').map((s) => s.trim()) : skills;

    const job = await Job.create({ title, company, location, salary, experience, skills: skillsArray, description, jobType });
    res.status(201).json({ success: true, message: 'Job created successfully', data: job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (req.body.skills && typeof req.body.skills === 'string') {
      req.body.skills = req.body.skills.split(',').map((s) => s.trim());
    }

    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, message: 'Job updated successfully', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    await job.deleteOne();
    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getJobs, getJob, createJob, updateJob, deleteJob };
