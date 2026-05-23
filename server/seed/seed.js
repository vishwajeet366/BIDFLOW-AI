/**
 * Database Seed Script
 * Populates the database with sample data for demo/testing.
 *
 * Usage: cd server && npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Tender = require('../models/Tender');
const Bid = require('../models/Bid');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bitflow';

const seed = async (mongooseInstance = mongoose) => {
  try {
    if (mongooseInstance.connection.readyState === 0) {
      await mongooseInstance.connect(MONGODB_URI);
    }
    console.log('📦 Connected to MongoDB. Seeding data...\n');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Tender.deleteMany({}),
      Bid.deleteMany({}),
      Notification.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data.');

    // ─── CREATE USERS ──────────────────────────────────────
    const passwordHash = await bcrypt.hash('password123', 12);

    const users = await User.insertMany([
      // Admins
      { name: 'Sarah Johnson', email: 'admin@bitflow.com', password: passwordHash, role: 'admin', company: 'BitFlow Corp', phone: '+1-555-0101', isVerified: true },
      { name: 'Michael Chen', email: 'admin2@bitflow.com', password: passwordHash, role: 'admin', company: 'BitFlow Corp', phone: '+1-555-0102', isVerified: true },
      { name: 'Priya Patel', email: 'admin3@bitflow.com', password: passwordHash, role: 'admin', company: 'BitFlow Corp', phone: '+1-555-0103', isVerified: true },

      // Contractors
      { name: 'Alex Rivera', email: 'alex@techsolutions.com', password: passwordHash, role: 'contractor', company: 'TechSolutions Inc.', phone: '+1-555-0201', isVerified: true, vendorScore: 82, vendorTier: 'Gold', totalBidsSubmitted: 15, totalBidsWon: 7 },
      { name: 'Emma Watson', email: 'emma@buildright.com', password: passwordHash, role: 'contractor', company: 'BuildRight Construction', phone: '+1-555-0202', isVerified: true, vendorScore: 91, vendorTier: 'Platinum', totalBidsSubmitted: 22, totalBidsWon: 14 },
      { name: 'James Thompson', email: 'james@cloudinfra.io', password: passwordHash, role: 'contractor', company: 'CloudInfra Solutions', phone: '+1-555-0203', isVerified: true, vendorScore: 65, vendorTier: 'Silver', totalBidsSubmitted: 8, totalBidsWon: 3 },
      { name: 'Fatima Al-Hassan', email: 'fatima@greenergy.com', password: passwordHash, role: 'contractor', company: 'GreenErgy Systems', phone: '+1-555-0204', isVerified: true, vendorScore: 74, vendorTier: 'Gold', totalBidsSubmitted: 12, totalBidsWon: 6 },
      { name: 'David Kim', email: 'david@nexusdev.com', password: passwordHash, role: 'contractor', company: 'Nexus Development', phone: '+1-555-0205', isVerified: true, vendorScore: 55, vendorTier: 'Silver', totalBidsSubmitted: 5, totalBidsWon: 1 },
      { name: 'Sofia Müller', email: 'sofia@databridge.de', password: passwordHash, role: 'contractor', company: 'DataBridge Analytics', phone: '+49-555-0206', isVerified: false, vendorScore: 30, vendorTier: 'Bronze', totalBidsSubmitted: 2, totalBidsWon: 0 },
      { name: 'Rajesh Kumar', email: 'rajesh@inframax.in', password: passwordHash, role: 'contractor', company: 'InfraMax India', phone: '+91-555-0207', isVerified: true, vendorScore: 88, vendorTier: 'Platinum', totalBidsSubmitted: 18, totalBidsWon: 11 },
      { name: 'Linda Park', email: 'linda@swiftlogistics.com', password: passwordHash, role: 'contractor', company: 'Swift Logistics', phone: '+1-555-0208', isVerified: true, vendorScore: 45, vendorTier: 'Bronze', totalBidsSubmitted: 3, totalBidsWon: 0 },

      // Evaluators
      { name: 'Dr. Robert Williams', email: 'evaluator@bitflow.com', password: passwordHash, role: 'evaluator', company: 'BitFlow Corp', phone: '+1-555-0301', isVerified: true },
      { name: 'Amanda Lee', email: 'evaluator2@bitflow.com', password: passwordHash, role: 'evaluator', company: 'BitFlow Corp', phone: '+1-555-0302', isVerified: true },
    ]);

    console.log(`👥 Created ${users.length} users.`);

    const admins = users.filter((u) => u.role === 'admin');
    const contractors = users.filter((u) => u.role === 'contractor');
    const evaluators = users.filter((u) => u.role === 'evaluator');

    // ─── CREATE TENDERS ────────────────────────────────────
    const now = new Date();
    const futureDate = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const pastDate = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const tenders = await Tender.insertMany([
      {
        title: 'Integrated State e-Procurement Portal Upgrade',
        description: 'Design and develop a comprehensive e-Procurement portal for the state government with modules for user registration, tender publishing, secure bidding, automatic evaluation, and audit logs. The system must support Indian digital signature certificates (DSC), role-based access control, and real-time reporting dashboards. Integration with state treasury and legacy databases is required.',
        category: 'IT & Software',
        budget: { min: 2500000, max: 5000000 },
        requirements: ['5+ years enterprise portal development', 'NIC/Government portal experience', 'DSC integration support', 'Security audit compliance (STQC)', 'Cloud deployment capability'],
        status: 'published',
        createdBy: admins[0]._id,
        assignedEvaluators: [evaluators[0]._id],
        publishedAt: pastDate(10),
        closingDate: futureDate(20),
        bidCount: 0,
      },
      {
        title: 'Bengaluru Smart City Traffic Flow Optimization',
        description: 'Implement an AI-driven traffic flow optimization system for urban zones. Includes IoT camera/sensor integration at 500+ major intersections, real-time traffic density analysis, predictive congestion modeling, and adaptive signal timing control. Must integrate with local traffic police control room systems.',
        category: 'IT & Software',
        budget: { min: 15000000, max: 30000000 },
        requirements: ['IoT traffic sensor integration', 'AI/ML congestion modeling expertise', 'Real-time high-throughput data processing', 'GIS map integration', 'Smart city project experience'],
        status: 'published',
        createdBy: admins[0]._id,
        assignedEvaluators: [evaluators[0]._id, evaluators[1]._id],
        publishedAt: pastDate(5),
        closingDate: futureDate(30),
        bidCount: 0,
      },
      {
        title: 'NHAI Regional Office Green Renovation (Mumbai)',
        description: 'Complete green renovation of a 40,000 sq ft regional office space for National Highways Authority of India. Includes structural stability checks, energy-efficient interior design, smart building systems, high-efficiency HVAC installation, solar rooftop integration, and GRIHA certification. Project must minimize disruption to daily operations.',
        category: 'Construction',
        budget: { min: 20000000, max: 35000000 },
        requirements: ['Class-A registered civil contractor', 'GRIHA/LEED certification experience', 'HVAC & smart automation installation', '10+ years commercial building experience', 'Bank solvency and performance guarantees'],
        status: 'published',
        createdBy: admins[1]._id,
        assignedEvaluators: [evaluators[1]._id],
        publishedAt: pastDate(15),
        closingDate: futureDate(15),
        bidCount: 0,
      },
      {
        title: 'E-Governance Consulting for Bihar Panchayati Raj',
        description: 'Strategic consulting engagement to design the roadmap for rural digitisation and e-panchayat initiatives. Scope includes assessment of infrastructure in 8000+ gram panchayats, digital literacy needs analysis, design of single-window public service portals, and implementation oversight guidelines.',
        category: 'Consulting',
        budget: { min: 800000, max: 1500000 },
        requirements: ['E-Governance roadmap strategy record', 'Rural development sector knowledge', 'Change management frameworks', 'Executive state-level presentation experience'],
        status: 'published',
        createdBy: admins[0]._id,
        assignedEvaluators: [evaluators[0]._id],
        publishedAt: pastDate(3),
        closingDate: futureDate(25),
        bidCount: 0,
      },
      {
        title: 'Ayushman Bharat Integrated Digital Health System (UP)',
        description: 'Develop an integrated Hospital Management Information System (HMIS) for public health centers. Modules include Ayushman Bharat Health Account (ABHA) registration, electronic health records (EHR), OPD queue management, pharmacy billing, and insurance claims integration. Must comply with ABDM guidelines and NDHM standards.',
        category: 'Healthcare',
        budget: { min: 3500000, max: 7500000 },
        requirements: ['ABDM sandbox integration approval', 'HIPAA/ABDM compliance experience', 'HL7 FHIR standard support', 'EHR application deployment in rural clinics', '24/7 technical support capability'],
        status: 'published',
        createdBy: admins[1]._id,
        assignedEvaluators: [evaluators[0]._id, evaluators[1]._id],
        publishedAt: pastDate(7),
        closingDate: futureDate(35),
        bidCount: 0,
      },
      {
        title: 'Gujarat Solar Power Park 5MW Grid Integration',
        description: 'Design, procurement, and grid-connected installation of a 5MW solar photovoltaic power plant with battery storage capacity. Scope includes terrain mapping, environmental impact approvals, grid substation synchronisation, and a 25-year performance monitoring setup.',
        category: 'Energy',
        budget: { min: 50000000, max: 80000000 },
        requirements: ['MNRE-approved solar developer', 'Grid interconnection approval record', 'High-capacity battery storage setups', 'Environmental compliance clearance certificates', 'Project performance warranty of 25 years'],
        status: 'published',
        createdBy: admins[2]._id,
        assignedEvaluators: [evaluators[1]._id],
        publishedAt: pastDate(12),
        closingDate: futureDate(45),
        bidCount: 0,
      },
      {
        title: 'Swayam Online Learning Portal Upgrade & CDN',
        description: 'Upgrade the national Swayam online learning platform to support high-definition video streaming, AI-based personalized learning paths, interactive regional language subtitle translation, and integration of CDNs to improve access in tier-3 cities.',
        category: 'Education',
        budget: { min: 1200000, max: 2500000 },
        requirements: ['EdTech platform engineering record', 'AWS/CDN configuration experience', 'AI subtitle/translation engine integration', 'High concurrent user traffic handling (50k+)', 'Regional language support setup'],
        status: 'closed',
        createdBy: admins[0]._id,
        assignedEvaluators: [evaluators[0]._id],
        publishedAt: pastDate(60),
        closingDate: pastDate(10),
        bidCount: 0,
      },
      {
        title: 'Delhi DTC Bus Tracking & Intelligent Fleet System',
        description: 'Implement a GPS-based bus location tracking, automatic passenger counting, and route scheduling system for 200 public transit buses. Must include an easy-to-use public commuter mobile app and a central operator dispatch dashboard.',
        category: 'Transportation',
        budget: { min: 800000, max: 1800000 },
        requirements: ['GPS & telemetry device integration', 'Commuter app development history', 'GIS mapping & scheduling algorithms', 'Government transport project experience', 'SLA monitoring dashboard'],
        status: 'draft',
        createdBy: admins[1]._id,
        closingDate: futureDate(60),
        bidCount: 0,
      },
      {
        title: 'BHEL Factory Automated Quality Control System',
        description: 'Automate BHEL heavy machinery plant assembly line inspection processes. Includes computer vision cameras for defect detection, robotic arm sorting integration, and a real-time SCADA/analytics dashboard.',
        category: 'Manufacturing',
        budget: { min: 3000000, max: 5000000 },
        requirements: ['Industrial factory automation history', 'SCADA / PLC programming expertise', 'Computer vision algorithm deployment', 'Robotic hardware integration', 'Safety standard compliance certifications'],
        status: 'awarded',
        createdBy: admins[2]._id,
        assignedEvaluators: [evaluators[0]._id],
        publishedAt: pastDate(90),
        closingDate: pastDate(30),
        awardedTo: contractors[1]._id,
        bidCount: 4,
      },
      {
        title: 'Security Audit & VAPT for Public Sector Bank App',
        description: 'Conduct a comprehensive vulnerability assessment and penetration testing (VAPT) for the mobile banking application. Must cover API security, source code review, compliance audits (RBI guidelines, ISO 27001), and remediation roadmapping.',
        category: 'IT & Software',
        budget: { min: 500000, max: 1000000 },
        requirements: ['CERT-In empanelled security auditor', 'OWASP Mobile Top 10 auditing record', 'ISO 27001 lead auditor certification', 'Banking security VAPT experience', 'Comprehensive remediation advice'],
        status: 'published',
        createdBy: admins[0]._id,
        assignedEvaluators: [evaluators[0]._id],
        publishedAt: pastDate(2),
        closingDate: futureDate(28),
        bidCount: 0,
      },
    ]);

    console.log(`📋 Created ${tenders.length} tenders.`);

    // ─── CREATE BIDS ───────────────────────────────────────
    const publishedTenders = tenders.filter((t) => t.status === 'published' || t.status === 'closed');

    const bidData = [];

    // Bids for e-Procurement Portal
    bidData.push(
      { tender: tenders[0]._id, contractor: contractors[0]._id, amount: 3800000, proposal: 'Our team at TechSolutions has 8 years of enterprise application development experience. We propose a modular portal architecture using microservices for e-Procurement, with a phased delivery timeline of 6 months. Our methodology includes agile sprints, comprehensive testing, and dedicated quality assurance. Key deliverables include user registration, secure bidding engine, DSC integration, and real-time dashboard. We guarantee STQC compliance and provide 1-year post-launch support.', deliveryTimeline: '6 months', submittedAt: pastDate(8) },
      { tender: tenders[0]._id, contractor: contractors[2]._id, amount: 3200000, proposal: 'CloudInfra proposes a cloud-native portal solution leveraging our existing government frameworks. Implementation in 5 months with continuous deployment. We handle DSC integration, multi-tenant support, and scalable architecture. Our team includes certified cloud architects and database specialists.', deliveryTimeline: '5 months', submittedAt: pastDate(7) },
      { tender: tenders[0]._id, contractor: contractors[4]._id, amount: 4500000, proposal: 'Nexus Development offers a comprehensive e-Procurement portal solution with milestone-based delivery. Phase 1: Requirements analysis and design (month 1-2). Phase 2: Core modules development with testing and documentation (month 3-5). Phase 3: Integration, security audit, and training (month 6-7). Full warranty and support included.', deliveryTimeline: '7 months', submittedAt: pastDate(6) },
      { tender: tenders[0]._id, contractor: contractors[6]._id, amount: 2900000, proposal: 'InfraMax India brings extensive portal development expertise with 18 successful implementations in India. Our proposal includes agile methodology, risk management plan, quality assurance framework, and comprehensive documentation. We offer competitive pricing with no compromise on quality. Team of 12 dedicated developers with certification in enterprise architecture.', deliveryTimeline: '5 months', submittedAt: pastDate(9) },
    );
 
    // Bids for Traffic Flow Optimization
    bidData.push(
      { tender: tenders[1]._id, contractor: contractors[0]._id, amount: 21000000, proposal: 'TechSolutions proposes an AI-powered traffic management platform for Bengaluru zones using deep learning for traffic prediction, IoT camera networks, and edge computing for real-time signal optimization. Our solution integrates with existing traffic room infrastructure and provides a dashboard.', deliveryTimeline: '12 months', submittedAt: pastDate(3) },
      { tender: tenders[1]._id, contractor: contractors[3]._id, amount: 26000000, proposal: 'GreenErgy Systems offers an environmentally-conscious traffic flow solution prioritizing emission reduction through intelligent traffic flow. Our IoT sensors are solar-powered, and our AI models optimize for both traffic flow and environmental impact. Includes a mobile app for commuters.', deliveryTimeline: '14 months', submittedAt: pastDate(2) },
      { tender: tenders[1]._id, contractor: contractors[6]._id, amount: 18000000, proposal: 'InfraMax India has implemented smart city traffic and infrastructure solutions across 3 major cities in India. Our traffic management system processes data from 1000+ IoT sensors in real-time using our proprietary edge computing platform. GIS map integration and predictive modeling included.', deliveryTimeline: '10 months', submittedAt: pastDate(4) },
    );
 
    // Bids for NHAI Renovation
    bidData.push(
      { tender: tenders[2]._id, contractor: contractors[1]._id, amount: 28000000, proposal: 'BuildRight Construction has completed over 50 commercial renovation projects in Mumbai and Delhi. We propose a phased green renovation approach to minimize disruption. Our team includes GRIHA-certified architects, smart building system integrators, and sustainable design specialists. 18-month project timeline with clear milestones.', deliveryTimeline: '18 months', submittedAt: pastDate(12) },
      { tender: tenders[2]._id, contractor: contractors[7]._id, amount: 32000000, proposal: 'Swift Logistics provides end-to-end construction management for NHAI. Our renovation plan includes modern workspace design, energy-efficient HVAC systems, and smart building automation. We handle all permitting and ensure compliance with local building codes.', deliveryTimeline: '16 months', submittedAt: pastDate(10) },
    );
 
    // Bids for Bihar Panchayati Raj
    bidData.push(
      { tender: tenders[3]._id, contractor: contractors[5]._id, amount: 1200000, proposal: 'DataBridge Analytics specializes in e-governance and digital transformation strategy. Our approach includes comprehensive current state assessment, technology roadmap development, change management framework, and ongoing implementation support in rural districts.', deliveryTimeline: '4 months', submittedAt: pastDate(1) },
      { tender: tenders[3]._id, contractor: contractors[2]._id, amount: 950000, proposal: 'CloudInfra offers cloud-first digital transformation consulting. We analyze your current panchayat infrastructure, identify optimization opportunities, and create a detailed migration roadmap. Our certified consultants have deep experience.', deliveryTimeline: '3 months', submittedAt: pastDate(2) },
    );
 
    // Bids for HMIS
    bidData.push(
      { tender: tenders[4]._id, contractor: contractors[0]._id, amount: 5500000, proposal: 'TechSolutions has built HMIS for 5 major clinics. Our platform is ABDM-compliant with HL7 FHIR support. Includes patient ABHA registration, electronic health records, pharmacy management, lab integration, and billing modules. Full training and 2-year support.', deliveryTimeline: '8 months', submittedAt: pastDate(5) },
      { tender: tenders[4]._id, contractor: contractors[6]._id, amount: 4800000, proposal: 'InfraMax India offers a battle-tested HMIS platform with customization for public health centers. Our system supports multilingual interfaces, telemedicine integration, and advanced analytics for clinical decision support.', deliveryTimeline: '7 months', submittedAt: pastDate(4) },
      { tender: tenders[4]._id, contractor: contractors[4]._id, amount: 6200000, proposal: 'Nexus Development proposes a modern microservices-based HMIS with comprehensive testing, documentation, and compliance verification. Each module undergoes rigorous security audit. We include staff training and ongoing maintenance.', deliveryTimeline: '9 months', submittedAt: pastDate(3) },
    );
 
    // Bids for Solar Farm
    bidData.push(
      { tender: tenders[5]._id, contractor: contractors[3]._id, amount: 65000000, proposal: 'GreenErgy Systems is a leading renewable energy provider with 20+ MW installed capacity. We handle everything from site assessment to grid connection. Our 5MW solar farm proposal includes premium tier-1 panels, battery storage, and advanced monitoring. 25-year performance warranty guaranteed.', deliveryTimeline: '18 months', submittedAt: pastDate(10) },
      { tender: tenders[5]._id, contractor: contractors[1]._id, amount: 72000000, proposal: 'BuildRight Construction offers comprehensive renewable energy construction services. Our proposal includes detailed engineering, permitting support, premium equipment procurement, professional installation, grid integration, and a state-of-the-art SCADA monitoring system.', deliveryTimeline: '20 months', submittedAt: pastDate(8) },
    );
 
    // Bids for Bank VAPT
    bidData.push(
      { tender: tenders[9]._id, contractor: contractors[2]._id, amount: 780000, proposal: 'CloudInfra security team includes CERT-In and CEH certified professionals. We offer comprehensive vulnerability assessment, internal and external penetration testing, API auditing, compliance review (RBI guidelines), and detailed remediation roadmap with priority rankings.', deliveryTimeline: '2 months', submittedAt: pastDate(1) },
      { tender: tenders[9]._id, contractor: contractors[0]._id, amount: 850000, proposal: 'TechSolutions red team has 10+ years of offensive security experience. Our methodology follows OWASP, PTES, and RBI frameworks. Deliverables include executive summary, technical findings report, risk assessment matrix, and hands-on VAPT remediation support.', deliveryTimeline: '6 weeks', submittedAt: pastDate(1) },
    );
 
    // Insert all bids
    const bids = await Bid.insertMany(bidData);
    console.log(`💰 Created ${bids.length} bids.`);
 
    // Update bid counts on tenders
    for (const tender of tenders) {
      const count = bids.filter((b) => b.tender.toString() === tender._id.toString()).length;
      await Tender.findByIdAndUpdate(tender._id, { bidCount: count });
    }
 
    // ─── CREATE NOTIFICATIONS ──────────────────────────────
    const notifications = [];
    for (const contractor of contractors) {
      notifications.push({
        user: contractor._id,
        title: 'Welcome to BitFlow! 🎉',
        message: 'Your contractor account is ready. Start browsing available tenders.',
        type: 'success',
      });
    }
    notifications.push(
      { user: admins[0]._id, title: 'New Bids Received', message: '4 new bids for Integrated e-Procurement Portal Upgrade.', type: 'info', link: `/admin/tenders/${tenders[0]._id}` },
      { user: admins[0]._id, title: 'Tender Deadline Approaching', message: 'NHAI Regional Office Green Renovation (Mumbai) closes in 15 days.', type: 'warning' },
      { user: admins[1]._id, title: 'Evaluation Pending', message: 'Swayam Online Learning Portal Upgrade & CDN bids are ready for evaluation.', type: 'info' },
    );
 
    await Notification.insertMany(notifications);
    console.log(`🔔 Created ${notifications.length} notifications.`);
 
    // ─── CREATE AUDIT LOGS ─────────────────────────────────
    const auditLogs = [
      { user: admins[0]._id, action: 'CREATE_TENDER', resource: 'Tender', details: 'Created Integrated State e-Procurement Portal Upgrade', timestamp: pastDate(10) },
      { user: admins[0]._id, action: 'PUBLISH_TENDER', resource: 'Tender', details: 'Published Integrated State e-Procurement Portal Upgrade', timestamp: pastDate(10) },
      { user: admins[1]._id, action: 'CREATE_TENDER', resource: 'Tender', details: 'Created NHAI Regional Office Green Renovation (Mumbai)', timestamp: pastDate(15) },
      { user: contractors[0]._id, action: 'SUBMIT_BID', resource: 'Bid', details: 'Submitted bid for e-Procurement Portal - ₹38,00,000', timestamp: pastDate(8) },
      { user: contractors[6]._id, action: 'SUBMIT_BID', resource: 'Bid', details: 'Submitted bid for e-Procurement Portal - ₹29,00,000', timestamp: pastDate(9) },
      { user: admins[0]._id, action: 'LOGIN', resource: 'User', details: 'Admin login', timestamp: pastDate(1) },
    ];

    await AuditLog.insertMany(auditLogs);
    console.log(`📝 Created ${auditLogs.length} audit logs.`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📌 Login credentials:');
    console.log('   Admin:      admin@bitflow.com / password123');
    console.log('   Contractor: alex@techsolutions.com / password123');
    console.log('   Evaluator:  evaluator@bitflow.com / password123');
    console.log('');

    if (require.main === module) {
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Seed error:', error);
    if (require.main === module) {
      process.exit(1);
    }
    throw error;
  }
};

if (require.main === module) {
  seed();
}

module.exports = seed;
