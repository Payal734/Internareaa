const express = require('express');
const router = express.Router();
const { getCourses, getCourse, createCourse, updateCourse, deleteCourse } = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/', getCourses);
router.get('/:id', getCourse);
router.post('/', protect, adminOnly, upload.single('thumbnail'), createCourse);
router.put('/:id', protect, adminOnly, upload.single('thumbnail'), updateCourse);
router.delete('/:id', protect, adminOnly, deleteCourse);

module.exports = router;
