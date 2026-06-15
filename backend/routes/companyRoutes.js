const express = require('express');
const router = express.Router();
const { getCompanies, getCompany, createCompany, updateCompany, deleteCompany } = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', getCompanies);
router.get('/:id', getCompany);
router.post('/', protect, adminOnly, upload.single('logo'), createCompany);
router.put('/:id', protect, adminOnly, upload.single('logo'), updateCompany);
router.delete('/:id', protect, adminOnly, deleteCompany);

module.exports = router;
