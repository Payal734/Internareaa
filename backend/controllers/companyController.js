const Company = require('../models/Company');

// @desc    Get all companies
// @route   GET /api/companies
const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find().sort({ companyName: 1 });
    res.json({ success: true, message: 'Companies fetched successfully', data: companies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single company
// @route   GET /api/companies/:id
const getCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, message: 'Company fetched successfully', data: company });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create company
// @route   POST /api/companies
const createCompany = async (req, res) => {
  try {
    const { companyName, website, address, email } = req.body;
    if (!companyName) return res.status(400).json({ success: false, message: 'Company name is required' });

    const logoUrl = req.file ? req.file.path : '';
    const company = await Company.create({ companyName, logo: logoUrl, website, address, email });
    res.status(201).json({ success: true, message: 'Company created successfully', data: company });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Company already exists' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update company
// @route   PUT /api/companies/:id
const updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    if (req.file) req.body.logo = req.file.path;

    const updated = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, message: 'Company updated successfully', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete company
// @route   DELETE /api/companies/:id
const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    await company.deleteOne();
    res.json({ success: true, message: 'Company deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getCompanies, getCompany, createCompany, updateCompany, deleteCompany };
