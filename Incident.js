const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  examination: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Examination',
    required: true
  },
  incidentType: {
    type: String,
    required: true,
    enum: [
      'Unauthorized Notes/Materials',
      'Writing on Body',
      'Communication/Collusion',
      'Copying',
      'Unusual Answer Similarity',
      'Suspicious Performance',
      'Handwriting Inconsistency',
      'Identity/Examination Irregularity'
    ]
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  venue: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  riskLevel: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High', 'Critical']
  },
  status: {
    type: String,
    required: true,
    enum: ['Reported', 'Under Review', 'Resolved'],
    default: 'Reported'
  },
  invigilator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviewerComment: {
    type: String,
    trim: true,
    default: ''
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.models.Incident || mongoose.model('Incident', IncidentSchema);