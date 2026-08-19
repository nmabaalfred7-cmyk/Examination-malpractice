const mongoose = require('mongoose');
const { User, Student, Examination, Incident } = require('./models/index.js');
const dotenv = require('dotenv');

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/malpractice_detection');
    console.log('📦 Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Student.deleteMany({});
    await Examination.deleteMany({});
    await Incident.deleteMany({});
    console.log('🧹 Cleared existing data');

    // Create users
    const admin = await User.create({
      username: 'admin',
      password: 'admin123',
      role: 'Admin',
      fullName: 'System Administrator'
    });

    const invigilator1 = await User.create({
      username: 'invigilator',
      password: 'invig123',
      role: 'Invigilator',
      fullName: 'John Invigilator'
    });

    const invigilator2 = await User.create({
      username: 'invigilator2',
      password: 'invig123',
      role: 'Invigilator',
      fullName: 'Mary Smith'
    });

    const invigilator3 = await User.create({
      username: 'invigilator3',
      password: 'invig123',
      role: 'Invigilator',
      fullName: 'David Johnson'
    });

    console.log('✅ Users created');

    // Create students
    const students = await Student.insertMany([
      {
        studentId: 'UDS001',
        name: 'Ama Mensah',
        programme: 'BSc Computer Science',
        level: 'Level 400'
      },
      {
        studentId: 'UDS002',
        name: 'Kwame Asare',
        programme: 'BSc Computer Science',
        level: 'Level 300'
      },
      {
        studentId: 'UDS003',
        name: 'Esi Quarshie',
        programme: 'BA Economics',
        level: 'Level 200'
      },
      {
        studentId: 'UDS004',
        name: 'Yaw Adjei',
        programme: 'BSc Mathematics',
        level: 'Level 400'
      },
      {
        studentId: 'UDS005',
        name: 'Abena Ofori',
        programme: 'BSc Information Technology',
        level: 'Level 300'
      }
    ]);
    console.log('✅ Students created');

    // Create examinations with multiple assigned invigilators
    const examinations = await Examination.insertMany([
      {
        courseCode: 'CSC401',
        courseTitle: 'Software Engineering',
        faculty: 'Faculty of Science and Technology',
        date: new Date('2026-12-15'),
        time: '09:00 - 12:00',
        venue: 'LT 201',
        assignedInvigilators: [invigilator1._id, invigilator2._id]
      },
      {
        courseCode: 'CSC301',
        courseTitle: 'Database Systems',
        faculty: 'Faculty of Science and Technology',
        date: new Date('2026-12-18'),
        time: '14:00 - 17:00',
        venue: 'LT 102',
        assignedInvigilators: [invigilator1._id, invigilator3._id]
      },
      {
        courseCode: 'ECO201',
        courseTitle: 'Microeconomics',
        faculty: 'Faculty of Economics',
        date: new Date('2026-12-20'),
        time: '09:00 - 12:00',
        venue: 'LT 301',
        assignedInvigilators: [invigilator2._id, invigilator3._id]
      },
      {
        courseCode: 'MTH401',
        courseTitle: 'Numerical Analysis',
        faculty: 'Faculty of Mathematics',
        date: new Date('2026-12-22'),
        time: '14:00 - 17:00',
        venue: 'LT 203',
        assignedInvigilators: [invigilator1._id]
      },
      {
        courseCode: 'CSC302',
        courseTitle: 'Computer Networks',
        faculty: 'Faculty of Science and Technology',
        date: new Date('2026-12-25'),
        time: '09:00 - 12:00',
        venue: 'LT 105',
        assignedInvigilators: [invigilator2._id]
      }
    ]);
    console.log('✅ Examinations created');

    // Create sample incidents
    const incidentData = [
      {
        student: students[0]._id,
        examination: examinations[0]._id,
        incidentType: 'Unauthorized Notes/Materials',
        description: 'Student was found with hidden notes during the examination',
        date: new Date('2026-12-15'),
        time: '09:30',
        venue: 'LT 201',
        score: 20,
        riskLevel: 'Low',
        invigilator: invigilator1._id,
        status: 'Reported'
      },
      {
        student: students[1]._id,
        examination: examinations[1]._id,
        incidentType: 'Communication/Collusion',
        description: 'Student was observed communicating with another student',
        date: new Date('2026-12-18'),
        time: '14:15',
        venue: 'LT 102',
        score: 20,
        riskLevel: 'Low',
        invigilator: invigilator1._id,
        status: 'Under Review'
      },
      {
        student: students[2]._id,
        examination: examinations[2]._id,
        incidentType: 'Copying',
        description: 'Student was caught copying from another student\'s paper',
        date: new Date('2026-12-20'),
        time: '09:30',
        venue: 'LT 301',
        score: 10,
        riskLevel: 'Low',
        invigilator: invigilator2._id,
        status: 'Reported'
      }
    ];

    await Incident.insertMany(incidentData);
    console.log('✅ Incidents created');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin:         username="admin", password="admin123"');
    console.log('   Invigilator 1: username="invigilator", password="invig123"');
    console.log('   Invigilator 2: username="invigilator2", password="invig123"');
    console.log('   Invigilator 3: username="invigilator3", password="invig123"');
    console.log('\n📌 Note: Each examination can have multiple invigilators assigned.');
    console.log('🚀 You can now start the server with: npm start');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();