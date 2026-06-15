const express = require('express');
const router = express.Router();
const { getCategories, getCategory, createCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', getCategories);
router.get('/:id', getCategory);
router.post('/', protect, adminOnly, upload.single('categoryImage'), createCategory);
router.put('/:id', protect, adminOnly, upload.single('categoryImage'), updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

module.exports = router;
