const mongoose = require('mongoose');

const COURSE_CATEGORIES = [
  'Java', 'Python', 'C', 'C++', 'HTML', 'CSS', 'JavaScript',
  'React', 'Node.js', 'MongoDB', 'Express.js', 'SQL',
  'Data Structures', 'AI', 'Machine Learning',
];

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: COURSE_CATEGORIES,
      required: [true, 'Course category is required'],
    },
    instructor: {
      type: String,
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
    },
    youtubeLink: {
      type: String,
      trim: true,
    },
    thumbnail: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      trim: true,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
