const express = require('express');
const { auth, adminOnly } = require('../middleware/auth.js');
const { Student, Examination, Incident, AuditLog } = require('../models/index.js');
const router = express.Router();

const INCIDENT_SCORES = {
  'Unauthorized Notes/Materials': 20,
  'Writing on Body': 15,
  'Communication/Collusion': 20,
  'Copying': 10,
  'Unusual Answer Similarity': 15,
  'Suspicious Performance': 5,
  'Handwriting Inconsistency': 5,
  'Identity/Examination Irregularity': 5
};

const getRiskLevel = (score) => {
  if (score <= 20) return 'Low';
  if (score <= 50) return 'Medium';
  if (score <= 75) return 'High';
  return 'Critical';
};

// Get all incidents
router.get('/', auth, async (req, res) => {
  try {
    const { status, riskLevel } = req.query;
    const filter = {};
    
    if (req.user.role === 'Invigilator') {
      filter.invigilator = req.user._id;
    }
    
    if (status) filter.status = status;
    if (riskLevel) filter.riskLevel = riskLevel;

    const incidents = await Incident.find(filter)
      .populate('student', 'studentId name programme level')
      .populate('examination', 'courseCode courseTitle date venue')
      .populate('invigilator', 'username fullName')
      .populate('reviewedBy', 'username fullName')
      .sort({ createdAt: -1 });

    res.json(incidents);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single incident
router.get('/:id', auth, async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('student', 'studentId name programme level')
      .populate('examination', 'courseCode courseTitle date venue')
      .populate('invigilator', 'username fullName')
      .populate('reviewedBy', 'username fullName');

    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    if (req.user.role === 'Invigilator' && incident.invigilator._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(incident);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Report malpractice
router.post('/', auth, async (req, res) => {
  try {
    const { studentId, examinationId, incidentType, description, date, time, venue } = req.body;

    if (!studentId || !examinationId || !incidentType || !description || !date || !time || !venue) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const examination = await Examination.findById(examinationId);
    if (!examination) {
      return res.status(404).json({ message: 'Examination not found' });
    }

    const score = INCIDENT_SCORES[incidentType] || 0;
    const riskLevel = getRiskLevel(score);

    const incident = new Incident({
      student: studentId,
      examination: examinationId,
      incidentType,
      description,
      date,
      time,
      venue,
      score,
      riskLevel,
      invigilator: req.user._id,
      status: 'Reported'
    });

    await incident.save();

    await AuditLog.create({
      user: req.user._id,
      username: req.user.username,
      role: req.user.role,
      action: 'REPORT_INCIDENT',
      details: `Reported ${incidentType} for student ${student.studentId} - Score: ${score}, Risk: ${riskLevel}`
    });

    res.status(201).json(incident);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update incident status (Admin only)
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const { status, reviewerComment } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ message: 'Incident not found' });
    }

    incident.status = status;
    if (reviewerComment) {
      incident.reviewerComment = reviewerComment;
    }
    if (status === 'Resolved') {
      incident.reviewedBy = req.user._id;
      incident.reviewedAt = new Date();
    }

    await incident.save();

    await AuditLog.create({
      user: req.user._id,
      username: req.user.username,
      role: req.user.role,
      action: 'UPDATE_INCIDENT_STATUS',
      details: `Updated incident ${incident._id} status to ${status}`
    });

    res.json(incident);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard stats
router.get('/stats/dashboard', auth, async (req, res) => {
  try {
    const filter = req.user.role === 'Invigilator' ? { invigilator: req.user._id } : {};

    const totalStudents = await Student.countDocuments();
    const totalExaminations = await Examination.countDocuments();
    const totalIncidents = await Incident.countDocuments(filter);
    const totalSuspectedCases = await Incident.countDocuments({ ...filter, status: { $ne: 'Resolved' } });

    const recentCases = await Incident.find(filter)
      .populate('student', 'studentId name')
      .populate('examination', 'courseCode courseTitle')
      .sort({ createdAt: -1 })
      .limit(5);

    const riskLevels = await Incident.aggregate([
      { $match: filter },
      { $group: { _id: '$riskLevel', count: { $sum: 1 } } }
    ]);

    res.json({
      totalStudents,
      totalExaminations,
      totalIncidents,
      totalSuspectedCases,
      recentCases,
      riskLevels
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;