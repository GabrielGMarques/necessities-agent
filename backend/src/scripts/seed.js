/**
 * Seed script to populate demo data for development/testing.
 * Run: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const config = require('../config');
const { Capability, Client, Match } = require('../models');

const CAPABILITIES = [
  {
    name: 'Cloud Migration Services',
    category: 'service',
    description: 'End-to-end cloud migration including assessment, planning, execution, and optimization. Supports AWS, Azure, and GCP.',
    keywords: ['cloud', 'migration', 'AWS', 'Azure', 'GCP', 'infrastructure'],
    companyName: 'Demo IT Services',
    sourceType: 'word',
    sourceFile: 'seed-data',
  },
  {
    name: 'Managed Security Operations Center (SOC)',
    category: 'service',
    description: '24/7 security monitoring, threat detection, and incident response using SIEM and SOAR platforms.',
    keywords: ['security', 'SOC', 'SIEM', 'threat detection', 'incident response', 'cybersecurity'],
    companyName: 'Demo IT Services',
    sourceType: 'word',
    sourceFile: 'seed-data',
  },
  {
    name: 'Custom Software Development',
    category: 'service',
    description: 'Full-stack application development using modern frameworks. Agile methodology with CI/CD pipelines.',
    keywords: ['software', 'development', 'agile', 'full-stack', 'CI/CD', 'applications'],
    companyName: 'Demo IT Services',
    sourceType: 'word',
    sourceFile: 'seed-data',
  },
  {
    name: 'Data Analytics Platform',
    category: 'product',
    description: 'Enterprise data analytics platform with real-time dashboards, ETL pipelines, and ML-powered insights.',
    keywords: ['analytics', 'data', 'dashboards', 'ETL', 'machine learning', 'BI'],
    companyName: 'Demo IT Services',
    sourceType: 'word',
    sourceFile: 'seed-data',
  },
  {
    name: 'Kubernetes Container Orchestration',
    category: 'technology',
    description: 'Container orchestration with Kubernetes including cluster management, auto-scaling, and service mesh integration.',
    keywords: ['kubernetes', 'containers', 'docker', 'orchestration', 'microservices', 'DevOps'],
    companyName: 'Demo IT Services',
    sourceType: 'word',
    sourceFile: 'seed-data',
  },
  {
    name: 'ERP Integration Solutions',
    category: 'solution',
    description: 'Seamless integration of ERP systems (SAP, Oracle, Microsoft Dynamics) with existing business processes.',
    keywords: ['ERP', 'SAP', 'Oracle', 'integration', 'business processes', 'Dynamics'],
    companyName: 'Demo IT Services',
    sourceType: 'word',
    sourceFile: 'seed-data',
  },
];

const CLIENTS = [
  {
    name: 'Meridian Healthcare Group',
    industry: 'Healthcare',
    description: 'Regional hospital network with 15 facilities looking to modernize IT infrastructure.',
    website: 'https://meridianhealthcare.example.com',
    needs: [
      { need: 'Migrate on-premise systems to the cloud for HIPAA-compliant hosting', priority: 'high', context: 'Current data center lease expires in 18 months' },
      { need: 'Implement advanced cybersecurity monitoring', priority: 'high', context: 'Recent security audit found vulnerabilities' },
      { need: 'Build patient portal with real-time health data', priority: 'medium', context: 'Competitive pressure from digital-first providers' },
    ],
    sourceType: 'url',
    sourceFile: 'seed-data',
  },
  {
    name: 'GreenLeaf Manufacturing',
    industry: 'Manufacturing',
    description: 'Mid-size manufacturer of sustainable packaging materials expanding operations globally.',
    website: 'https://greenleafmfg.example.com',
    needs: [
      { need: 'ERP system integration across 3 international facilities', priority: 'high', context: 'Recent acquisition requires unified operations' },
      { need: 'Production analytics dashboard for real-time monitoring', priority: 'medium', context: 'Need to improve OEE metrics' },
      { need: 'Container-based deployment for microservices architecture', priority: 'low', context: 'Tech team wants to modernize development workflow' },
    ],
    sourceType: 'excel',
    sourceFile: 'seed-data',
  },
  {
    name: 'Pinnacle Financial Advisors',
    industry: 'Financial Services',
    description: 'Wealth management firm serving high-net-worth individuals, planning digital transformation.',
    needs: [
      { need: 'Custom client portal with portfolio analytics', priority: 'high', context: 'Clients demanding self-service digital tools' },
      { need: 'Regulatory compliance data management', priority: 'high', context: 'New SEC regulations require enhanced reporting' },
    ],
    sourceType: 'pdf',
    sourceFile: 'seed-data',
  },
];

async function seed() {
  await mongoose.connect(config.mongodb.uri);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    Capability.deleteMany({}),
    Client.deleteMany({}),
    Match.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Seed capabilities
  const caps = await Capability.insertMany(CAPABILITIES);
  console.log(`Seeded ${caps.length} capabilities`);

  // Seed clients
  const clients = await Client.insertMany(CLIENTS);
  console.log(`Seeded ${clients.length} clients`);

  // Seed sample matches
  const matches = [
    {
      client: clients[0]._id,
      clientNeed: 'Migrate on-premise systems to the cloud for HIPAA-compliant hosting',
      matchedCapabilities: [
        { capability: caps[0]._id, relevanceScore: 0.92, reasoning: 'Direct cloud migration service with multi-cloud support, ideal for healthcare compliance needs.' },
        { capability: caps[1]._id, relevanceScore: 0.78, reasoning: 'SOC service can ensure HIPAA security compliance during and after migration.' },
      ],
      overallScore: 0.88,
      summary: 'Strong opportunity — Meridian Healthcare needs cloud migration and security, both core offerings.',
      recommendedAction: 'Schedule discovery call with CTO to discuss HIPAA-compliant cloud architecture. Prepare healthcare-specific case studies.',
      status: 'new',
    },
    {
      client: clients[1]._id,
      clientNeed: 'ERP system integration across 3 international facilities',
      matchedCapabilities: [
        { capability: caps[5]._id, relevanceScore: 0.95, reasoning: 'ERP Integration Solutions directly addresses multi-facility integration challenge.' },
        { capability: caps[3]._id, relevanceScore: 0.65, reasoning: 'Analytics platform could complement ERP with cross-facility dashboards.' },
      ],
      overallScore: 0.82,
      summary: 'High-value ERP integration opportunity with upsell potential for analytics.',
      recommendedAction: 'Propose ERP integration assessment workshop. Highlight experience with SAP/Oracle in manufacturing.',
      status: 'new',
    },
    {
      client: clients[2]._id,
      clientNeed: 'Custom client portal with portfolio analytics',
      matchedCapabilities: [
        { capability: caps[2]._id, relevanceScore: 0.88, reasoning: 'Custom software development team can build the portal with modern frameworks.' },
        { capability: caps[3]._id, relevanceScore: 0.82, reasoning: 'Data analytics platform provides ready-made components for portfolio visualization.' },
      ],
      overallScore: 0.85,
      summary: 'Strong fit — combine custom development with analytics platform for a comprehensive client portal.',
      recommendedAction: 'Prepare a demo of analytics platform customized for financial data. Propose phased development approach.',
      status: 'reviewed',
    },
  ];

  await Match.insertMany(matches);
  console.log(`Seeded ${matches.length} matches`);

  await mongoose.disconnect();
  console.log('Seed complete!');
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
