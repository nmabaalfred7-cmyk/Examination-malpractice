const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

console.log('📁 Current directory:', __dirname);
console.log('📁 Trying to load routes...');

// Import routes with try-catch for debugging
let authRoutes, studentRoutes, examinationRoutes, incidentRoutes, auditRoutes;

try {
  authRoutes = require('./routes/auth.js');
  console.log('✅ Loaded auth routes');
} catch (err) {
  console.error('❌ Failed to load auth routes:', err.message);
  process.exit(1);
}

try {
  studentRoutes = require('./routes/students.js');
  console.log('✅ Loaded student routes');
} catch (err) {
  console.error('❌ Failed to load student routes:', err.message);
  process.exit(1);
}

try {
  examinationRoutes = require('./routes/examinations.js');
  console.log('✅ Loaded examination routes');
} catch (err) {
  console.error('❌ Failed to load examination routes:', err.message);
  process.exit(1);
}

try {
  incidentRoutes = require('./routes/incidents.js');
  console.log('✅ Loaded incident routes');
} catch (err) {
  console.error('❌ Failed to load incident routes:', err.message);
  process.exit(1);
}

try {
  auditRoutes = require('./routes/audit.js');
  console.log('✅ Loaded audit routes');
} catch (err) {
  console.error('❌ Failed to load audit routes:', err.message);
  process.exit(1);
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/examinations', examinationRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/audit', auditRoutes);

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Handle SPA routing - serve index.html for all non-API routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/malpractice_detection')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('💡 Please make sure MongoDB is running.');
    console.log('   Download from: https://www.mongodb.com/try/download/community');
  });

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 API available at http://localhost:${PORT}/api`);
});