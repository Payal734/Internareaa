const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['job', 'internship', 'course'], required: true },
    title: { type: String, required: true },
    company: { type: String, default: '' },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    /* Job / Internship */
    experience: { type: String, default: '' },
    resumeLink: { type: String, default: '' },
    coverLetter: { type: String, default: '' },
    /* Internship specific */
    college: { type: String, default: '' },
    yearOfStudy: { type: String, default: '' },
    motivation: { type: String, default: '' },
    /* Course specific */
    courseLevel: { type: String, default: '' },
    background: { type: String, default: '' },
    goal: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);
