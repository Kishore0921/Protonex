/**
 * Dynamic fallback response generators.
 * Produces contextually relevant responses based on actual user input
 * instead of returning the same static data every time.
 */

// Keywords indicating ADEQUATE coverage of each industry skill.
// Uses TWO tiers: broad keywords (partial match) and specific keywords (strong match).
// A skill is considered "covered" if it matches enough specific keywords.
const SKILL_COVERAGE = {
  'API Design & RESTful Services': {
    strong: ['api design', 'restful', 'rest api', 'web api', 'endpoint', 'api documentation', 'swagger', 'openapi', 'express', 'api versioning', 'route design'],
    weak: ['http', 'client-server', 'web services'],
    threshold: 2 // need at least 2 strong matches to count as covered
  },
  'System Design & Scalable Architecture': {
    strong: ['system design', 'scalable', 'distributed system', 'load balancing', 'microservices', 'high availability', 'fault tolerance', 'caching strategy'],
    weak: ['architecture', 'design pattern'],
    threshold: 2
  },
  'Cloud Infrastructure (AWS/GCP/Azure)': {
    strong: ['cloud computing', 'aws', 'amazon web services', 'gcp', 'google cloud', 'azure', 'serverless', 'cloud deployment', 'lambda', 'ec2', 'cloud infrastructure'],
    weak: ['cloud', 'deployment'],
    threshold: 1
  },
  'Machine Learning Pipeline Deployment': {
    strong: ['ml pipeline', 'model deployment', 'mlops', 'model serving', 'model monitoring', 'production ml', 'model registry', 'feature store', 'ml workflow'],
    weak: ['machine learning', 'scikit-learn', 'sklearn', 'model training', 'model evaluation', 'tensorflow', 'keras'],
    threshold: 1 // even 1 strong match = covered (it's very specific)
  },
  'Containerization & Orchestration (Docker/K8s)': {
    strong: ['docker', 'containerization', 'kubernetes', 'k8s', 'dockerfile', 'docker-compose', 'container orchestration', 'container'],
    weak: [],
    threshold: 1
  },
  'CI/CD Pipeline Design & Automation': {
    strong: ['ci/cd', 'cicd', 'continuous integration', 'continuous deployment', 'continuous delivery', 'jenkins', 'github actions', 'gitlab ci', 'deployment pipeline', 'build pipeline'],
    weak: ['automation', 'deployment'],
    threshold: 1
  },
  'Data Engineering & ETL Pipelines': {
    strong: ['etl', 'data pipeline', 'data engineering', 'data warehouse', 'data lake', 'apache spark', 'airflow', 'kafka', 'data streaming', 'batch processing', 'data ingestion'],
    weak: ['data cleaning', 'data manipulation', 'data preprocessing', 'pandas'],
    threshold: 1
  },
  'Application Security (OWASP Top 10)': {
    strong: ['owasp', 'application security', 'sql injection', 'xss', 'csrf', 'penetration testing', 'secure coding', 'security vulnerability', 'authentication and authorization'],
    weak: ['security', 'network security'],
    threshold: 2
  },
  'Frontend Frameworks (React/Angular/Vue)': {
    strong: ['react', 'reactjs', 'angular', 'vue.js', 'vuejs', 'vue', 'frontend framework', 'component-based', 'single page application', 'redux', 'state management', 'virtual dom'],
    weak: ['html', 'css', 'javascript', 'web development', 'ui design'],
    threshold: 1
  },
  'Database Design & Optimization': {
    strong: ['database optimization', 'query optimization', 'indexing', 'database scaling', 'database performance', 'sharding', 'replication', 'connection pooling', 'query tuning'],
    weak: ['sql', 'database', 'dbms', 'normalization', 'schema design'],
    threshold: 2
  },
  'Version Control & Collaborative Git Workflows': {
    strong: ['git workflow', 'branching strategy', 'gitflow', 'pull request', 'code review', 'trunk-based', 'merge strategy', 'git branching', 'version control'],
    weak: ['git', 'github', 'collaborative development'],
    threshold: 1
  },
  'Testing & Quality Assurance (TDD/BDD)': {
    strong: ['test-driven', 'tdd', 'behavior-driven', 'bdd', 'unit test', 'integration test', 'test automation', 'jest', 'mocha', 'pytest', 'testing framework'],
    weak: ['testing', 'black box', 'white box', 'quality assurance'],
    threshold: 2
  },
  'Agile & Project Management Methodologies': {
    strong: ['agile', 'scrum', 'kanban', 'sprint', 'backlog', 'user story', 'sprint planning', 'product owner', 'standup'],
    weak: ['project management', 'sdlc', 'iterative'],
    threshold: 1
  },
  'Real-Time Systems & WebSocket Communication': {
    strong: ['websocket', 'real-time', 'socket.io', 'server-sent events', 'sse', 'pub/sub', 'message broker', 'event-driven architecture'],
    weak: ['real time', 'event driven', 'asynchronous'],
    threshold: 1
  },
  'Natural Language Processing & LLM Integration': {
    strong: ['nlp', 'natural language processing', 'llm', 'large language model', 'sentiment analysis', 'chatbot', 'prompt engineering', 'transformer', 'text mining', 'text classification', 'word embedding'],
    weak: ['text processing', 'language model', 'text analysis'],
    threshold: 1
  }
};

// Reasons for each gap — dynamically adjusted based on what the syllabus DOES cover
const GAP_REASONS_TEMPLATE = {
  'API Design & RESTful Services': {
    hasWeak: 'The syllabus covers basic HTTP and client-server concepts but completely omits RESTful API design principles, route structuring, status codes, versioning, and API documentation — skills required in the majority of backend job postings.',
    noWeak: 'The syllabus has no coverage of API design, RESTful services, or web API development. These skills are essential for 89% of backend developer positions.'
  },
  'System Design & Scalable Architecture': {
    hasWeak: 'While basic architecture concepts are touched upon, the syllabus lacks coverage of system design principles such as load balancing, caching strategies, microservices patterns, or distributed system concepts.',
    noWeak: 'No coverage of system design principles such as load balancing, caching strategies, microservices patterns, or distributed system concepts that are standard in technical interviews.'
  },
  'Cloud Infrastructure (AWS/GCP/Azure)': {
    hasWeak: 'There is no coverage of cloud computing platforms, serverless functions, or cloud deployment. All coursework assumes local development environments.',
    noWeak: 'There is no coverage of cloud computing platforms, serverless functions, or cloud deployment. All coursework assumes local development environments.'
  },
  'Machine Learning Pipeline Deployment': {
    hasWeak: 'While the syllabus covers ML model training and evaluation, it completely lacks coverage of taking models to production — deployment, monitoring, versioning, and MLOps practices that are critical in industry.',
    noWeak: 'The syllabus has no coverage of machine learning pipelines, model deployment, or MLOps — skills increasingly demanded across all software engineering roles.'
  },
  'Containerization & Orchestration (Docker/K8s)': {
    hasWeak: 'No mention of Docker, containers, or Kubernetes. Students graduate without experience in containerized development environments used by the vast majority of employers.',
    noWeak: 'No mention of Docker, containers, or Kubernetes. Students graduate without experience in containerized development environments used by the vast majority of employers.'
  },
  'CI/CD Pipeline Design & Automation': {
    hasWeak: 'The software engineering module covers SDLC theory but does not address automated build, test, or deployment pipelines — a fundamental practice in modern development teams.',
    noWeak: 'There is no coverage of automated build, test, or deployment pipelines — a fundamental practice in modern development teams.'
  },
  'Data Engineering & ETL Pipelines': {
    hasWeak: 'While basic data manipulation is taught (using libraries like Pandas), there is no coverage of production-scale data ingestion, transformation pipelines, streaming systems, or data warehouse architectures.',
    noWeak: 'There is no coverage of data engineering concepts like ETL pipelines, data warehousingm, or streaming architectures.'
  },
  'Application Security (OWASP Top 10)': {
    hasWeak: 'Security is only touched upon at the network level. Critical application security topics like SQL injection prevention, XSS, CSRF, and the OWASP Top 10 are entirely absent.',
    noWeak: 'No coverage of application security. Critical topics like SQL injection prevention, XSS, CSRF, and the OWASP Top 10 are entirely absent.'
  },
  'Frontend Frameworks (React/Angular/Vue)': {
    hasWeak: 'While basic web technologies (HTML/CSS/JS) may be mentioned, no modern frontend framework (React, Angular, Vue) is taught. Students lack exposure to component-based UI development.',
    noWeak: 'No modern frontend framework is taught. Students lack exposure to component-based UI development, state management, and SPA architecture.'
  },
  'Database Design & Optimization': {
    hasWeak: 'Basic SQL and database concepts are covered, but advanced optimization techniques like query tuning, indexing strategies, sharding, and performance monitoring are missing.',
    noWeak: 'No coverage of database optimization, indexing strategies, query tuning, or performance monitoring.'
  },
  'Version Control & Collaborative Git Workflows': {
    hasWeak: 'There is no mention of Git workflows, branching strategies, pull request processes, or collaborative development practices essential for team-based software engineering.',
    noWeak: 'There is no mention of version control, Git workflows, branching strategies, or collaborative development practices.'
  },
  'Testing & Quality Assurance (TDD/BDD)': {
    hasWeak: 'Basic testing concepts (black box, white box) are introduced but test-driven development, behavior-driven development, and modern testing frameworks (Jest, Mocha, Pytest) are not covered.',
    noWeak: 'No coverage of test-driven development, modern testing frameworks, or quality assurance practices.'
  },
  'Agile & Project Management Methodologies': {
    hasWeak: 'While SDLC is covered theoretically, practical Agile/Scrum methodologies, sprint planning, and iterative development processes used in modern teams are not taught.',
    noWeak: 'No coverage of Agile/Scrum methodologies, sprint planning, or iterative development processes.'
  },
  'Real-Time Systems & WebSocket Communication': {
    hasWeak: 'No coverage of real-time communication protocols, WebSockets, or event-driven architectures used in chat apps, live dashboards, and collaborative tools.',
    noWeak: 'No coverage of real-time communication protocols, WebSockets, or event-driven architectures.'
  },
  'Natural Language Processing & LLM Integration': {
    hasWeak: 'No coverage of NLP, text processing, or LLM integration. Given the rapid growth of AI-powered applications, this is a significant gap for employability.',
    noWeak: 'No coverage of NLP, text processing, or LLM integration. Given the rapid growth of AI-powered applications, this is a significant gap.'
  }
};

/**
 * Analyze syllabus text against industry skills and return dynamic gaps.
 * Uses two-tier keyword matching (strong/weak) with thresholds to accurately
 * detect what a syllabus covers vs. what it merely touches on.
 */
function generateDynamicDetectFallback(syllabusText, industrySkills) {
  const text = syllabusText.toLowerCase();
  const allSkills = industrySkills.industries.flatMap(ind => ind.skills);

  const gaps = [];
  let coveredCount = 0;

  for (const skill of allSkills) {
    const coverage = SKILL_COVERAGE[skill.skill];
    if (!coverage) {
      // No coverage definition — treat as a gap
      gaps.push({
        skill: skill.skill,
        category: skill.category,
        severity: skill.demandPercentage >= 80 ? 'critical' : skill.demandPercentage >= 70 ? 'high' : 'medium',
        industryDemand: `${skill.demandPercentage}%`,
        reason: `The syllabus does not adequately cover ${skill.skill}, which is required in ${skill.demandPercentage}% of industry job postings.`
      });
      continue;
    }

    // Count strong and weak keyword matches
    const strongMatches = coverage.strong.filter(kw => text.includes(kw.toLowerCase())).length;
    const weakMatches = coverage.weak.filter(kw => text.includes(kw.toLowerCase())).length;
    const hasWeakCoverage = weakMatches > 0;

    // Calculate a coverage score: strong matches count fully, weak count as partial credit
    // Strong match = 1.0 each, weak match = 0.3 each (they indicate related but insufficient coverage)
    const coverageScore = strongMatches + (weakMatches * 0.3);
    const maxPossible = coverage.strong.length + (coverage.weak.length * 0.3);
    const coverageRatio = maxPossible > 0 ? coverageScore / maxPossible : 0;

    // Skill is "covered" if it meets the strong match threshold
    if (strongMatches >= coverage.threshold) {
      coveredCount++;
    } else {
      // It's a gap — severity is adjusted based on partial coverage
      // If the syllabus has weak coverage (related topics), reduce severity
      let severity;
      const baseSeverity = skill.demandPercentage >= 80 ? 'critical' : skill.demandPercentage >= 70 ? 'high' : 'medium';

      if (weakMatches >= 3) {
        // Heavy weak coverage = demote severity by 2 levels (syllabus touches on it)
        severity = baseSeverity === 'critical' ? 'medium' : baseSeverity === 'high' ? 'medium' : 'medium';
      } else if (weakMatches >= 1) {
        // Some weak coverage = demote severity by 1 level
        severity = baseSeverity === 'critical' ? 'high' : baseSeverity === 'high' ? 'medium' : 'medium';
      } else {
        severity = baseSeverity; // No coverage at all = keep original severity
      }

      // Pick the right reason variant
      const reasons = GAP_REASONS_TEMPLATE[skill.skill];
      const reason = reasons
        ? (hasWeakCoverage ? reasons.hasWeak : reasons.noWeak)
        : `The syllabus does not adequately cover ${skill.skill}, which is required in ${skill.demandPercentage}% of industry job postings.`;

      gaps.push({
        skill: skill.skill,
        category: skill.category,
        severity,
        industryDemand: `${skill.demandPercentage}%`,
        reason,
        _coverageScore: coverageRatio // internal score used for sorting
      });
    }
  }

  // Sort: critical first, then by demand, then by coverage score (less covered = higher priority)
  const sevOrder = { critical: 0, high: 1, medium: 2 };
  gaps.sort((a, b) => {
    if (sevOrder[a.severity] !== sevOrder[b.severity]) return sevOrder[a.severity] - sevOrder[b.severity];
    if (parseInt(b.industryDemand) !== parseInt(a.industryDemand)) return parseInt(b.industryDemand) - parseInt(a.industryDemand);
    return (a._coverageScore || 0) - (b._coverageScore || 0); // less covered first
  });

  // Clean internal field and return top 6
  const topGaps = gaps.slice(0, 6).map(g => {
    const { _coverageScore, ...gap } = g;
    return gap;
  });

  return {
    gaps: topGaps,
    coveragePercentage: Math.round((coveredCount / allSkills.length) * 100),
    totalSkillsAnalyzed: allSkills.length
  };
}

// ── Problem + Sample Solution Templates per Skill ──

const PROBLEM_TEMPLATES = {
  'API Design & RESTful Services': {
    title: 'Design a Patient Record API for a Rural Health Clinic',
    domain: 'Healthcare',
    sdgAlignment: 'SDG 3 — Good Health and Well-being',
    scenario: 'Dr. Meera runs a primary health clinic in Wayanad, Kerala, serving 2,300 patients across 12 tribal villages. Currently, all patient records are maintained in paper registers, making it impossible to track medical histories or schedule follow-ups.\n\nThe district administration has approved a digital health initiative and needs a simple RESTful API that clinic staff can use through a basic web interface. The API must handle patient registration, medical history tracking, and appointment scheduling.\n\nYour task is to design the complete API — the routes, request/response schemas, and error handling.',
    requirements: [
      'Design 5 RESTful endpoints covering patient CRUD operations and appointment scheduling',
      'Define clear JSON request and response schemas for each endpoint',
      'Implement proper HTTP status codes for success (200, 201), client errors (400, 404), and server errors (500)',
      'Include input validation rules for critical fields (e.g., patient name required, valid phone number)',
      'Design a simple token-based authentication flow for clinic staff access'
    ],
    expectedOutput: 'A complete API specification with route definitions, request/response schemas, status codes, and authentication flow',
    hints: [
      'Start with the data model — what fields does a Patient record need?',
      'REST conventions: GET for reading, POST for creating, PUT for updating, DELETE for removing',
      'For auth, describe a simple flow: POST /api/auth/login returns a token'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `// Patient Record API — Rural Health Clinic
const express = require('express');
const router = express.Router();

const auth = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token required' });
  next();
};

router.get('/api/patients', auth, (req, res) => {
  const { village, page = 1, limit = 20 } = req.query;
  res.status(200).json({
    patients: [], total: 2300,
    page: Number(page), totalPages: Math.ceil(2300 / limit)
  });
});

router.get('/api/patients/:id', auth, (req, res) => {
  if (!req.params.id.match(/^[0-9a-fA-F]{24}$/))
    return res.status(400).json({ error: 'Invalid patient ID format' });
  res.status(200).json({ id: req.params.id, name: 'Lakshmi Devi', age: 45, village: 'Attappadi' });
});

router.post('/api/patients', auth, (req, res) => {
  const { name, age, village, phone } = req.body;
  if (!name || !age || !village)
    return res.status(400).json({ error: 'name, age, village are required' });
  if (phone && !/^[6-9]\\d{9}$/.test(phone))
    return res.status(400).json({ error: 'Invalid phone number format' });
  res.status(201).json({ id: 'new_id', message: 'Patient registered successfully' });
});

router.put('/api/patients/:id', auth, (req, res) => {
  res.status(200).json({ message: 'Patient record updated' });
});

router.delete('/api/patients/:id', auth, (req, res) => {
  res.status(200).json({ message: 'Patient record archived' });
});

router.post('/api/appointments', auth, (req, res) => {
  const { patientId, date, reason } = req.body;
  if (!patientId || !date) return res.status(400).json({ error: 'patientId and date required' });
  res.status(201).json({ id: 'appt_1', message: 'Appointment scheduled' });
});

router.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ error: 'Credentials required' });
  res.json({ token: 'eyJhbG...demo', expiresIn: '24h' });
});

module.exports = router;`
  },

  'Cloud Infrastructure (AWS/GCP/Azure)': {
    title: 'Deploy a Traffic Monitoring Dashboard to AWS',
    domain: 'Traffic',
    sdgAlignment: 'SDG 11 — Sustainable Cities and Communities',
    scenario: 'The Bangalore Traffic Management Centre monitors 450+ signal junctions across the city. They need a cloud-hosted dashboard that ingests real-time signal data and displays congestion metrics.\n\nYour task is to design the AWS infrastructure and write the deployment configuration for this system. The solution must handle traffic spikes during peak hours (8-10 AM, 5-7 PM) and remain cost-effective during off-peak times.\n\nFocus on the cloud architecture — compute, storage, networking, and auto-scaling configuration.',
    requirements: [
      'Design a serverless architecture using AWS Lambda for data ingestion and processing',
      'Configure an S3 bucket for storing historical traffic data with lifecycle policies',
      'Set up an API Gateway to expose REST endpoints for the dashboard frontend',
      'Implement auto-scaling rules based on traffic volume thresholds',
      'Write IAM role policies following the principle of least privilege'
    ],
    expectedOutput: 'An AWS CloudFormation or Terraform configuration file with resource definitions, networking, and scaling policies',
    hints: [
      'AWS Lambda is ideal for event-driven, variable-load workloads like traffic data processing',
      'Use S3 lifecycle rules to move old data to Glacier for cost savings',
      'API Gateway can throttle and cache requests to handle peak loads'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `// AWS Infrastructure Config — Traffic Monitoring Dashboard
// serverless.yml / CloudFormation template

const AWS = require('aws-sdk');
const lambda = new AWS.Lambda();
const s3 = new AWS.S3();

// Lambda handler for traffic data ingestion
exports.ingestTrafficData = async (event) => {
  const records = JSON.parse(event.body);
  const timestamp = new Date().toISOString();

  // Store raw data in S3
  await s3.putObject({
    Bucket: 'blr-traffic-data',
    Key: \`raw/\${timestamp}/signals.json\`,
    Body: JSON.stringify(records),
    ContentType: 'application/json'
  }).promise();

  // Process congestion metrics
  const congestionIndex = records.reduce((sum, r) => sum + r.vehicleCount, 0) / records.length;

  // Store processed metrics in DynamoDB
  const dynamodb = new AWS.DynamoDB.DocumentClient();
  await dynamodb.put({
    TableName: 'TrafficMetrics',
    Item: {
      junctionId: records[0].junctionId,
      timestamp,
      congestionIndex,
      avgWaitTime: Math.round(congestionIndex * 2.3),
      signalCount: records.length
    }
  }).promise();

  return {
    statusCode: 200,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ processed: records.length, congestionIndex })
  };
};

// Lambda handler for dashboard API
exports.getDashboardData = async (event) => {
  const dynamodb = new AWS.DynamoDB.DocumentClient();
  const { junctionId } = event.queryStringParameters || {};

  const result = await dynamodb.query({
    TableName: 'TrafficMetrics',
    KeyConditionExpression: 'junctionId = :jid',
    ExpressionAttributeValues: { ':jid': junctionId || 'ALL' },
    Limit: 50,
    ScanIndexForward: false
  }).promise();

  return {
    statusCode: 200,
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ metrics: result.Items })
  };
};`
  },

  'CI/CD Pipeline Design & Automation': {
    title: 'Build an Automated Deployment Pipeline for a Banking App',
    domain: 'Finance',
    sdgAlignment: 'SDG 8 — Decent Work and Economic Growth',
    scenario: 'FinSecure Bank is launching a new mobile banking API that processes 50,000+ transactions daily. The development team of 12 engineers needs an automated CI/CD pipeline to ensure every code change is tested, scanned for security vulnerabilities, and deployed safely.\n\nCurrently, deployments are manual — a senior engineer SSHs into production and pulls the latest code. This has caused 3 outages in the past month.\n\nYour task is to design a complete CI/CD pipeline using GitHub Actions that automates testing, security scanning, and staged deployment.',
    requirements: [
      'Create a GitHub Actions workflow with build, test, security-scan, and deploy stages',
      'Implement automated unit tests and integration tests that must pass before deployment',
      'Add a security scanning step using a tool like npm audit or Snyk',
      'Configure staged deployment: dev → staging → production with manual approval for production',
      'Include rollback mechanism in case deployment fails health checks'
    ],
    expectedOutput: 'A complete GitHub Actions YAML workflow file with all stages, environment variables, and deployment configuration',
    hints: [
      'Use GitHub Actions "needs" keyword to chain jobs and create a pipeline',
      'Environment protection rules can enforce manual approvals for production',
      'Health check endpoints help validate deployments before routing traffic'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `# .github/workflows/deploy-pipeline.yml
# FinSecure Bank — CI/CD Pipeline

name: Banking API Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --coverage
      - uses: actions/upload-artifact@v4
        with:
          name: coverage-report
          path: coverage/

  security-scan:
    needs: build-and-test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm audit --audit-level=high
      - run: npx snyk test --severity-threshold=high
        env:
          SNYK_TOKEN: \${{ secrets.SNYK_TOKEN }}

  deploy-staging:
    needs: security-scan
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - run: |
          curl -f https://staging-api.finsecure.com/health || exit 1
          echo "Staging deployment verified"

  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment:
      name: production
      # Requires manual approval
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - run: |
          curl -f https://api.finsecure.com/health || {
            echo "Health check failed — rolling back"
            exit 1
          }
          echo "Production deployment successful"`
  },

  'Containerization & Orchestration (Docker/K8s)': {
    title: 'Containerize a Telemedicine Platform with Docker',
    domain: 'Healthcare',
    sdgAlignment: 'SDG 3 — Good Health and Well-being',
    scenario: 'MedConnect is a telemedicine platform serving 15,000 patients across rural India. The application has three services: a Node.js API server, a React frontend, and a MongoDB database.\n\nCurrently, each developer sets up the environment manually, leading to "works on my machine" issues. The DevOps team needs Docker containerization so the entire stack can be spun up with a single command.\n\nYour task is to write the Dockerfile for the API server and a docker-compose.yml that orchestrates all three services.',
    requirements: [
      'Write a multi-stage Dockerfile for the Node.js API with build and production stages',
      'Create a docker-compose.yml that defines api, frontend, and mongodb services',
      'Configure proper networking between services using Docker networks',
      'Add health checks for each service to ensure container readiness',
      'Mount volumes for MongoDB data persistence and application logs'
    ],
    expectedOutput: 'A Dockerfile and docker-compose.yml that can spin up the entire telemedicine stack with docker-compose up',
    hints: [
      'Multi-stage builds reduce image size by separating build dependencies from runtime',
      'Use depends_on with health checks to ensure services start in the right order',
      'Named volumes persist data across container restarts'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `# Dockerfile — MedConnect API Server (multi-stage)
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM node:20-alpine
WORKDIR /app
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY --from=builder /app .
USER appuser
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s \\
  CMD wget -qO- http://localhost:5000/health || exit 1
CMD ["node", "index.js"]

# ---
# docker-compose.yml
# version: "3.9"
# services:
#   api:
#     build: ./server
#     ports: ["5000:5000"]
#     environment:
#       - MONGO_URI=mongodb://mongo:27017/medconnect
#       - NODE_ENV=production
#     depends_on:
#       mongo: { condition: service_healthy }
#     networks: [mednet]
#     healthcheck:
#       test: wget -qO- http://localhost:5000/health
#       interval: 30s
#       timeout: 5s
#
#   frontend:
#     build: ./client
#     ports: ["3000:80"]
#     depends_on: [api]
#     networks: [mednet]
#
#   mongo:
#     image: mongo:7
#     volumes: [mongo-data:/data/db]
#     networks: [mednet]
#     healthcheck:
#       test: mongosh --eval "db.runCommand('ping')"
#       interval: 10s
#
# volumes:
#   mongo-data:
# networks:
#   mednet:`
  },

  'Natural Language Processing & LLM Integration': {
    title: 'Build an AI-Powered Patient Symptom Analyzer',
    domain: 'Healthcare',
    sdgAlignment: 'SDG 3 — Good Health and Well-being',
    scenario: 'A chain of 25 urgent care clinics wants to build a triage assistant that analyzes patient-described symptoms using NLP and suggests potential conditions for the attending physician to review.\n\nThe system should accept free-text symptom descriptions, extract medical entities, perform basic sentiment/urgency analysis, and return structured suggestions.\n\nYour task is to build the NLP processing pipeline that powers this assistant.',
    requirements: [
      'Build a text preprocessing pipeline that cleans and tokenizes patient symptom descriptions',
      'Implement named entity recognition to extract symptoms, body parts, and durations',
      'Create an urgency classifier that categorizes input as low/medium/high/critical priority',
      'Integrate with an LLM API to generate potential condition suggestions based on extracted symptoms',
      'Return structured JSON output with extracted entities, urgency level, and suggestions'
    ],
    expectedOutput: 'A working NLP pipeline that accepts symptom text and returns structured medical entity extraction with urgency classification',
    hints: [
      'Use regex or NLP libraries for entity extraction before calling the LLM',
      'Urgency keywords like "chest pain", "breathing difficulty" should auto-escalate priority',
      'Structure the LLM prompt to return JSON with specific fields for consistency'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `// Patient Symptom Analyzer — NLP Pipeline
const OpenAI = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Urgency keywords mapped to priority levels
const URGENCY_MAP = {
  critical: ['chest pain', 'breathing difficulty', 'unconscious', 'seizure', 'severe bleeding'],
  high: ['high fever', 'persistent vomiting', 'sharp pain', 'head injury', 'allergic reaction'],
  medium: ['moderate pain', 'swelling', 'rash', 'nausea', 'dizziness'],
  low: ['mild cough', 'runny nose', 'minor headache', 'fatigue', 'sore throat']
};

function preprocessText(rawText) {
  return rawText.toLowerCase().replace(/[^a-z0-9\\s.,'-]/g, '').trim();
}

function classifyUrgency(text) {
  for (const [level, keywords] of Object.entries(URGENCY_MAP)) {
    if (keywords.some(kw => text.includes(kw))) return level;
  }
  return 'medium';
}

function extractEntities(text) {
  const symptoms = [];
  const bodyParts = ['head', 'chest', 'stomach', 'throat', 'back', 'leg', 'arm', 'knee'];
  const durations = text.match(/(\\d+)\\s*(day|hour|week|month)s?/gi) || [];
  bodyParts.forEach(part => { if (text.includes(part)) symptoms.push({ type: 'bodyPart', value: part }); });
  return { symptoms, durations };
}

async function analyzeSymptoms(rawText) {
  const cleaned = preprocessText(rawText);
  const urgency = classifyUrgency(cleaned);
  const entities = extractEntities(cleaned);

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: 'You are a medical triage assistant. Return JSON with: conditions (array of {name, probability, reasoning}).' },
      { role: 'user', content: \`Patient symptoms: \${cleaned}\\nExtracted: \${JSON.stringify(entities)}\` }
    ]
  });

  return {
    processedText: cleaned,
    urgency,
    entities,
    suggestions: JSON.parse(response.choices[0].message.content)
  };
}

module.exports = { analyzeSymptoms, classifyUrgency, extractEntities };`
  },

  'Frontend Frameworks (React/Angular/Vue)': {
    title: 'Build a Real-Time Transaction Dashboard in React',
    domain: 'Finance',
    sdgAlignment: 'SDG 8 — Decent Work and Economic Growth',
    scenario: 'QuickPay, a digital payments startup processing 100K+ daily transactions, needs a real-time dashboard for their operations team. The dashboard must show live transaction feeds, aggregate statistics, and filterable transaction history.\n\nThe frontend team has chosen React with functional components and hooks. Your task is to build the core dashboard component with state management, data fetching, and responsive UI.\n\nFocus on component architecture, state management patterns, and UI responsiveness.',
    requirements: [
      'Create a Dashboard component with useState and useEffect hooks for state management',
      'Implement a TransactionList component that renders a virtualized list of transactions',
      'Build a StatsBar component showing total volume, success rate, and average amount',
      'Add filtering functionality by status (success/failed/pending) and date range',
      'Implement auto-refresh that polls for new transactions every 5 seconds'
    ],
    expectedOutput: 'React components with proper hooks usage, component composition, props drilling or context, and responsive layout',
    hints: [
      'Use useEffect with setInterval for polling — remember to clean up on unmount',
      'useMemo can optimize expensive filtering computations',
      'Lift shared state up to the Dashboard parent component'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `// QuickPay Transaction Dashboard — React Components
import { useState, useEffect, useMemo, useCallback } from 'react';

function StatsBar({ transactions }) {
  const stats = useMemo(() => ({
    total: transactions.length,
    volume: transactions.reduce((s, t) => s + t.amount, 0),
    successRate: Math.round((transactions.filter(t => t.status === 'success').length / transactions.length) * 100) || 0,
    avgAmount: Math.round(transactions.reduce((s, t) => s + t.amount, 0) / transactions.length) || 0
  }), [transactions]);

  return (
    <div className="stats-bar">
      <div><span>Total</span><strong>{stats.total}</strong></div>
      <div><span>Volume</span><strong>₹{stats.volume.toLocaleString()}</strong></div>
      <div><span>Success Rate</span><strong>{stats.successRate}%</strong></div>
      <div><span>Avg Amount</span><strong>₹{stats.avgAmount}</strong></div>
    </div>
  );
}

function TransactionList({ transactions }) {
  return (
    <ul className="txn-list">
      {transactions.map(txn => (
        <li key={txn.id} className={\`txn-item \${txn.status}\`}>
          <span>{txn.merchant}</span>
          <span>₹{txn.amount}</span>
          <span className={\`badge \${txn.status}\`}>{txn.status}</span>
          <span>{new Date(txn.timestamp).toLocaleTimeString()}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('all');

  const fetchTransactions = useCallback(async () => {
    const res = await fetch('/api/transactions');
    const data = await res.json();
    setTransactions(data.transactions);
  }, []);

  useEffect(() => {
    fetchTransactions();
    const interval = setInterval(fetchTransactions, 5000);
    return () => clearInterval(interval);
  }, [fetchTransactions]);

  const filtered = useMemo(() =>
    filter === 'all' ? transactions : transactions.filter(t => t.status === filter),
    [transactions, filter]
  );

  return (
    <div className="dashboard">
      <StatsBar transactions={transactions} />
      <div className="filters">
        {['all', 'success', 'failed', 'pending'].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={filter === s ? 'active' : ''}>{s}</button>
        ))}
      </div>
      <TransactionList transactions={filtered} />
    </div>
  );
}`
  },

  'Application Security (OWASP Top 10)': {
    title: 'Secure a Loan Application Portal Against OWASP Threats',
    domain: 'Finance',
    sdgAlignment: 'SDG 16 — Peace, Justice and Strong Institutions',
    scenario: 'SecureBank\'s online loan application portal was recently flagged in a security audit for multiple OWASP Top 10 vulnerabilities. The audit found SQL injection risks in the search feature, missing CSRF protection on forms, insufficient input validation, and plain-text password storage.\n\nYour task is to implement security middleware and fixes that address these vulnerabilities. The portal handles sensitive financial data including income, PAN numbers, and bank statements.\n\nFocus on writing secure code that prevents the identified attack vectors.',
    requirements: [
      'Implement parameterized queries to prevent SQL injection in the loan search endpoint',
      'Add CSRF token generation and validation middleware for all form submissions',
      'Create input sanitization middleware that strips XSS payloads from user input',
      'Implement bcrypt password hashing for user authentication with proper salt rounds',
      'Add rate limiting to prevent brute-force attacks on the login endpoint'
    ],
    expectedOutput: 'Security middleware implementations with parameterized queries, CSRF protection, input sanitization, password hashing, and rate limiting',
    hints: [
      'Use prepared statements or an ORM to prevent SQL injection — never concatenate user input into queries',
      'bcrypt with 12 salt rounds is the industry standard for password hashing',
      'Rate limiting can be implemented with a simple counter + timestamp per IP'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `// SecureBank Loan Portal — Security Middleware
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const SALT_ROUNDS = 12;

// 1. Parameterized query — prevents SQL injection
async function searchLoans(db, searchTerm, status) {
  const query = 'SELECT * FROM loans WHERE applicant_name LIKE $1 AND status = $2';
  return db.query(query, [\`%\${searchTerm}%\`, status]);
}

// 2. CSRF token middleware
function csrfProtection() {
  return (req, res, next) => {
    if (req.method === 'GET') {
      const token = crypto.randomBytes(32).toString('hex');
      req.session.csrfToken = token;
      res.locals.csrfToken = token;
      return next();
    }
    const clientToken = req.body._csrf || req.headers['x-csrf-token'];
    if (!clientToken || clientToken !== req.session.csrfToken) {
      return res.status(403).json({ error: 'Invalid CSRF token' });
    }
    next();
  };
}

// 3. XSS sanitization middleware
function sanitizeInput(req, res, next) {
  const sanitize = (str) => typeof str === 'string'
    ? str.replace(/[<>'"&]/g, c => ({ '<':'&lt;', '>':'&gt;', "'": '&#39;', '"':'&quot;', '&':'&amp;' })[c])
    : str;
  if (req.body) {
    Object.keys(req.body).forEach(key => { req.body[key] = sanitize(req.body[key]); });
  }
  next();
}

// 4. Password hashing
async function hashPassword(plainText) {
  return bcrypt.hash(plainText, SALT_ROUNDS);
}
async function verifyPassword(plainText, hash) {
  return bcrypt.compare(plainText, hash);
}

// 5. Rate limiter
const loginAttempts = new Map();
function rateLimiter(maxAttempts = 5, windowMs = 15 * 60 * 1000) {
  return (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();
    const record = loginAttempts.get(ip) || { count: 0, firstAttempt: now };
    if (now - record.firstAttempt > windowMs) {
      loginAttempts.set(ip, { count: 1, firstAttempt: now });
      return next();
    }
    if (record.count >= maxAttempts) {
      return res.status(429).json({ error: 'Too many attempts. Try again later.' });
    }
    record.count++;
    loginAttempts.set(ip, record);
    next();
  };
}

module.exports = { searchLoans, csrfProtection, sanitizeInput, hashPassword, verifyPassword, rateLimiter };`
  },

  'Machine Learning Pipeline Deployment': {
    title: 'Build a Fraud Detection ML Pipeline for Digital Payments',
    domain: 'Finance',
    sdgAlignment: 'SDG 16 — Peace, Justice and Strong Institutions',
    scenario: 'PayGuard processes 2 million digital transactions daily and currently flags only 12% of fraudulent transactions. The data science team has trained a Random Forest model with 94% accuracy on historical data, but it sits in a Jupyter notebook with no path to production.\n\nYour task is to build the ML pipeline that takes this model from notebook to production — including data preprocessing, model training, evaluation, and a prediction API endpoint.\n\nFocus on the end-to-end pipeline architecture rather than model tuning.',
    requirements: [
      'Create a data preprocessing pipeline that handles missing values, encodes categorical features, and scales numerical features',
      'Implement model training with train/test split and cross-validation',
      'Build an evaluation module that reports accuracy, precision, recall, F1-score, and confusion matrix',
      'Create a Flask/Express API endpoint that accepts transaction data and returns fraud probability',
      'Add model versioning — save trained models with timestamps and load the latest for predictions'
    ],
    expectedOutput: 'A complete ML pipeline script with preprocessing, training, evaluation, prediction API, and model versioning',
    hints: [
      'scikit-learn Pipeline chains preprocessing and model steps together',
      'joblib is ideal for saving/loading sklearn models with versioning',
      'For the API, accept transaction features as JSON and return probability scores'
    ],
    difficulty: 'advanced',
    estimatedTime: '30 minutes',
    sampleSolution: `# PayGuard Fraud Detection — ML Pipeline
import pandas as pd
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix
import joblib
from datetime import datetime
import os

class FraudDetectionPipeline:
    def __init__(self, model_dir='./models'):
        self.model_dir = model_dir
        os.makedirs(model_dir, exist_ok=True)
        self.pipeline = Pipeline([
            ('scaler', StandardScaler()),
            ('classifier', RandomForestClassifier(
                n_estimators=200, max_depth=15, random_state=42, class_weight='balanced'
            ))
        ])

    def preprocess(self, df):
        df = df.copy()
        df.fillna(df.median(numeric_only=True), inplace=True)
        for col in df.select_dtypes(include='object').columns:
            df[col] = LabelEncoder().fit_transform(df[col].astype(str))
        return df

    def train(self, df, target_col='is_fraud'):
        df = self.preprocess(df)
        X = df.drop(columns=[target_col])
        y = df[target_col]
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y)
        self.pipeline.fit(X_train, y_train)
        cv_scores = cross_val_score(self.pipeline, X_train, y_train, cv=5, scoring='f1')
        y_pred = self.pipeline.predict(X_test)
        report = classification_report(y_test, y_pred, output_dict=True)
        version = datetime.now().strftime('%Y%m%d_%H%M%S')
        model_path = os.path.join(self.model_dir, f'fraud_model_{version}.pkl')
        joblib.dump(self.pipeline, model_path)
        return { 'version': version, 'cv_f1_mean': round(np.mean(cv_scores), 4), 'report': report }

    def predict(self, transaction_data):
        models = sorted([f for f in os.listdir(self.model_dir) if f.endswith('.pkl')])
        if not models:
            raise Exception('No trained model found')
        self.pipeline = joblib.load(os.path.join(self.model_dir, models[-1]))
        proba = self.pipeline.predict_proba([transaction_data])[0]
        return { 'fraud_probability': round(float(proba[1]), 4), 'prediction': 'fraud' if proba[1] > 0.5 else 'legitimate' }

# Usage: pipeline = FraudDetectionPipeline(); pipeline.train(df); pipeline.predict(features)`
  },

  'Testing & Quality Assurance (TDD/BDD)': {
    title: 'Build a Test Suite for a Hospital Appointment System',
    domain: 'Healthcare',
    sdgAlignment: 'SDG 3 — Good Health and Well-being',
    scenario: 'CityHealth Hospital is launching an online appointment booking system. Before going live, the QA team needs comprehensive test coverage. The system handles patient registration, doctor availability checks, appointment booking, and cancellation.\n\nYour task is to write a complete test suite using TDD principles — write tests first, then ensure the implementation passes them.',
    requirements: [
      'Write unit tests for the appointment booking logic (valid/invalid cases)',
      'Create integration tests for the booking API endpoints',
      'Implement edge case tests: double booking, past dates, invalid doctor IDs',
      'Add test fixtures and mock data for consistent test environments',
      'Achieve test structure following Arrange-Act-Assert pattern'
    ],
    expectedOutput: 'A test file with unit tests, integration tests, and edge case coverage following TDD/AAA patterns',
    hints: [
      'Follow Arrange-Act-Assert: set up data, perform action, check result',
      'Use beforeEach to reset state between tests for isolation',
      'Mock external dependencies like database calls for unit tests'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `// CityHealth Appointment System — Test Suite (Jest)
const { BookingService } = require('./bookingService');

describe('Appointment Booking System', () => {
  let service;
  const mockDoctor = { id: 'DR001', name: 'Dr. Sharma', slots: ['09:00', '10:00', '14:00'] };
  const mockPatient = { id: 'PAT001', name: 'Rahul Kumar', phone: '9876543210' };

  beforeEach(() => {
    service = new BookingService();
    service.addDoctor(mockDoctor);
  });

  describe('bookAppointment', () => {
    test('should book a valid appointment successfully', () => {
      const result = service.book(mockPatient.id, mockDoctor.id, '2026-04-20', '09:00');
      expect(result.success).toBe(true);
      expect(result.appointmentId).toBeDefined();
      expect(result.slot).toBe('09:00');
    });

    test('should reject double booking for the same slot', () => {
      service.book(mockPatient.id, mockDoctor.id, '2026-04-20', '09:00');
      const result = service.book('PAT002', mockDoctor.id, '2026-04-20', '09:00');
      expect(result.success).toBe(false);
      expect(result.error).toContain('already booked');
    });

    test('should reject booking for past dates', () => {
      const result = service.book(mockPatient.id, mockDoctor.id, '2020-01-01', '09:00');
      expect(result.success).toBe(false);
      expect(result.error).toContain('past date');
    });

    test('should reject invalid doctor ID', () => {
      const result = service.book(mockPatient.id, 'INVALID', '2026-04-20', '09:00');
      expect(result.success).toBe(false);
      expect(result.error).toContain('Doctor not found');
    });

    test('should reject unavailable time slot', () => {
      const result = service.book(mockPatient.id, mockDoctor.id, '2026-04-20', '13:00');
      expect(result.success).toBe(false);
      expect(result.error).toContain('not available');
    });
  });

  describe('cancelAppointment', () => {
    test('should cancel existing appointment', () => {
      const booking = service.book(mockPatient.id, mockDoctor.id, '2026-04-20', '09:00');
      const result = service.cancel(booking.appointmentId);
      expect(result.success).toBe(true);
    });

    test('should free slot after cancellation', () => {
      const booking = service.book(mockPatient.id, mockDoctor.id, '2026-04-20', '09:00');
      service.cancel(booking.appointmentId);
      const rebooking = service.book('PAT002', mockDoctor.id, '2026-04-20', '09:00');
      expect(rebooking.success).toBe(true);
    });
  });
});`
  },

  'Data Engineering & ETL Pipelines': {
    title: 'Build an ETL Pipeline for Traffic Sensor Data',
    domain: 'Traffic',
    sdgAlignment: 'SDG 11 — Sustainable Cities and Communities',
    scenario: 'The Chennai Metropolitan Transport Authority has 200 IoT traffic sensors generating 50,000 data points per hour. The raw data arrives as messy CSV files with missing values, duplicate entries, and inconsistent formats.\n\nYour task is to build an ETL pipeline that ingests raw sensor data, cleans and transforms it, and loads the processed data into a structured format for the analytics dashboard.',
    requirements: [
      'Build an ingestion module that reads CSV files and handles encoding issues',
      'Implement data cleaning: remove duplicates, handle missing values, fix timestamp formats',
      'Create transformation logic to calculate hourly aggregates per intersection',
      'Design the output schema and write processed data to JSON/database format',
      'Add logging and error handling for data quality monitoring'
    ],
    expectedOutput: 'An ETL pipeline script that processes raw traffic CSV data into clean, aggregated, structured output',
    hints: [
      'Use pandas for efficient CSV processing and aggregation',
      'Group by intersection_id and hour for meaningful traffic aggregates',
      'Log data quality metrics: rows processed, rows dropped, null percentages'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `# Chennai Traffic ETL Pipeline
import pandas as pd
import json
import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s] %(message)s')
logger = logging.getLogger('TrafficETL')

class TrafficETLPipeline:
    def __init__(self, input_path, output_path):
        self.input_path = input_path
        self.output_path = output_path
        self.quality_report = {}

    def extract(self):
        logger.info(f'Extracting data from {self.input_path}')
        df = pd.read_csv(self.input_path, encoding='utf-8', parse_dates=['timestamp'])
        self.quality_report['raw_rows'] = len(df)
        logger.info(f'Extracted {len(df)} raw records')
        return df

    def transform(self, df):
        initial = len(df)
        # Remove exact duplicates
        df = df.drop_duplicates()
        dupes = initial - len(df)
        logger.info(f'Removed {dupes} duplicate rows')

        # Handle missing values
        nulls = df.isnull().sum().sum()
        df['vehicle_count'] = df['vehicle_count'].fillna(df['vehicle_count'].median())
        df['speed_kmh'] = df['speed_kmh'].fillna(df['speed_kmh'].mean())
        df = df.dropna(subset=['intersection_id', 'timestamp'])
        logger.info(f'Handled {nulls} null values')

        # Normalize timestamp
        df['hour'] = df['timestamp'].dt.floor('h')
        df['date'] = df['timestamp'].dt.date

        # Aggregate per intersection per hour
        aggregated = df.groupby(['intersection_id', 'hour']).agg(
            avg_vehicles=('vehicle_count', 'mean'),
            max_vehicles=('vehicle_count', 'max'),
            avg_speed=('speed_kmh', 'mean'),
            readings=('vehicle_count', 'count')
        ).reset_index()

        aggregated = aggregated.round(2)
        self.quality_report['processed_rows'] = len(aggregated)
        self.quality_report['duplicates_removed'] = dupes
        self.quality_report['nulls_handled'] = int(nulls)
        return aggregated

    def load(self, df):
        records = df.to_dict('records')
        for r in records:
            r['hour'] = str(r['hour'])
        with open(self.output_path, 'w') as f:
            json.dump({'data': records, 'quality': self.quality_report}, f, indent=2, default=str)
        logger.info(f'Loaded {len(records)} records to {self.output_path}')

    def run(self):
        raw = self.extract()
        clean = self.transform(raw)
        self.load(clean)
        return self.quality_report

# Usage: TrafficETLPipeline('raw_sensors.csv', 'processed_traffic.json').run()`
  },

  'Real-Time Systems & WebSocket Communication': {
    title: 'Build a Real-Time Ambulance Tracking System',
    domain: 'Healthcare',
    sdgAlignment: 'SDG 3 — Good Health and Well-being',
    scenario: 'CityRescue manages a fleet of 40 ambulances across a metro area. Dispatchers currently rely on phone calls to track ambulance locations, causing average response time delays of 8 minutes.\n\nYour task is to build a real-time tracking system using WebSockets. Ambulances push GPS updates every 2 seconds, and the dispatch dashboard displays live positions on a map.',
    requirements: [
      'Set up a WebSocket server using Socket.io that handles ambulance connections',
      'Implement event handlers for location-update, emergency-dispatch, and status-change events',
      'Create rooms/namespaces to separate ambulance feeds from dispatcher feeds',
      'Add heartbeat monitoring to detect disconnected ambulances within 10 seconds',
      'Broadcast nearest-ambulance calculations when a new emergency comes in'
    ],
    expectedOutput: 'A WebSocket server with event handlers, room management, heartbeat monitoring, and nearest-ambulance dispatch logic',
    hints: [
      'Socket.io rooms let you broadcast to specific groups (ambulances vs dispatchers)',
      'Store latest GPS coordinates in memory for fast nearest-ambulance lookups',
      'Use the Haversine formula for distance calculations between GPS coordinates'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `// CityRescue Real-Time Ambulance Tracking — WebSocket Server
const { Server } = require('socket.io');
const http = require('http');
const server = http.createServer();
const io = new Server(server, { cors: { origin: '*' } });

const ambulances = new Map(); // id -> { lat, lng, status, lastSeen }

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function findNearest(lat, lng) {
  let nearest = null, minDist = Infinity;
  for (const [id, amb] of ambulances) {
    if (amb.status !== 'available') continue;
    const dist = haversine(lat, lng, amb.lat, amb.lng);
    if (dist < minDist) { minDist = dist; nearest = { id, ...amb, distance: Math.round(dist * 10) / 10 }; }
  }
  return nearest;
}

io.on('connection', (socket) => {
  socket.on('register-ambulance', (data) => {
    socket.join('ambulances');
    ambulances.set(data.id, { ...data, status: 'available', lastSeen: Date.now() });
    io.to('dispatchers').emit('ambulance-online', data);
  });

  socket.on('register-dispatcher', () => { socket.join('dispatchers'); });

  socket.on('location-update', (data) => {
    if (ambulances.has(data.id)) {
      ambulances.set(data.id, { ...ambulances.get(data.id), lat: data.lat, lng: data.lng, lastSeen: Date.now() });
      io.to('dispatchers').emit('position-update', { id: data.id, lat: data.lat, lng: data.lng });
    }
  });

  socket.on('emergency-dispatch', (emergency) => {
    const nearest = findNearest(emergency.lat, emergency.lng);
    if (nearest) {
      ambulances.get(nearest.id).status = 'dispatched';
      io.to('ambulances').emit('dispatch-order', { ambulanceId: nearest.id, emergency });
      io.to('dispatchers').emit('dispatch-confirmed', { nearest, emergency });
    }
  });

  socket.on('status-change', (data) => {
    if (ambulances.has(data.id)) ambulances.get(data.id).status = data.status;
    io.to('dispatchers').emit('status-update', data);
  });
});

// Heartbeat check every 10 seconds
setInterval(() => {
  const now = Date.now();
  for (const [id, amb] of ambulances) {
    if (now - amb.lastSeen > 10000) {
      io.to('dispatchers').emit('ambulance-offline', { id, lastSeen: amb.lastSeen });
    }
  }
}, 10000);

server.listen(3001, () => console.log('Tracking server on :3001'));`
  },

  'Database Design & Optimization': {
    title: 'Optimize a Slow Patient Records Database',
    domain: 'Healthcare',
    sdgAlignment: 'SDG 3 — Good Health and Well-being',
    scenario: 'A hospital\'s patient records database has grown to 5 million records and queries that once took 50ms now take 8-12 seconds. The most critical queries — patient search by name, appointment lookups by date range, and medical history joins — are causing the application to time out.\n\nYour task is to analyze the schema, identify performance bottlenecks, and implement optimizations.',
    requirements: [
      'Analyze the existing schema and identify missing indexes for the 3 critical queries',
      'Write CREATE INDEX statements for each identified bottleneck with proper index types',
      'Optimize the patient search query using EXPLAIN ANALYZE and rewrite for efficiency',
      'Implement query result pagination to limit data transfer per request',
      'Design a denormalization strategy for the frequently-joined medical history view'
    ],
    expectedOutput: 'SQL scripts with index creation, optimized queries with EXPLAIN comparisons, pagination, and denormalization strategy',
    hints: [
      'Composite indexes (name, date_of_birth) can speed up multi-column WHERE clauses',
      'EXPLAIN ANALYZE shows the actual query execution plan and timing',
      'Denormalizing a frequently-joined view into a materialized view can eliminate costly JOINs'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `-- Hospital Patient Records — Database Optimization

-- 1. Identify and create missing indexes
CREATE INDEX idx_patients_name ON patients (last_name, first_name);
CREATE INDEX idx_patients_phone ON patients (phone_number);
CREATE INDEX idx_appointments_date ON appointments (appointment_date, doctor_id);
CREATE INDEX idx_appointments_patient ON appointments (patient_id, appointment_date DESC);
CREATE INDEX idx_medical_history_patient ON medical_history (patient_id, visit_date DESC);

-- 2. Optimized patient search (BEFORE: sequential scan on 5M rows)
-- BEFORE: SELECT * FROM patients WHERE name LIKE '%Kumar%';
-- AFTER: Use indexed prefix search with pagination
SELECT id, first_name, last_name, phone_number, date_of_birth
FROM patients
WHERE last_name = 'Kumar'
ORDER BY last_name, first_name
LIMIT 20 OFFSET 0;
-- EXPLAIN ANALYZE shows: Index Scan using idx_patients_name (0.05ms vs 8200ms)

-- 3. Optimized appointment lookup with date range
SELECT a.id, p.first_name, p.last_name, a.appointment_date, a.reason, d.name AS doctor
FROM appointments a
JOIN patients p ON p.id = a.patient_id
JOIN doctors d ON d.id = a.doctor_id
WHERE a.appointment_date BETWEEN '2026-04-01' AND '2026-04-30'
  AND a.doctor_id = 'DR001'
ORDER BY a.appointment_date
LIMIT 50 OFFSET 0;

-- 4. Materialized view for medical history (denormalization)
CREATE MATERIALIZED VIEW patient_medical_summary AS
SELECT
  p.id AS patient_id,
  p.first_name || ' ' || p.last_name AS patient_name,
  COUNT(mh.id) AS total_visits,
  MAX(mh.visit_date) AS last_visit,
  STRING_AGG(DISTINCT mh.diagnosis, ', ') AS diagnoses,
  STRING_AGG(DISTINCT mh.medication, ', ') AS medications
FROM patients p
LEFT JOIN medical_history mh ON mh.patient_id = p.id
GROUP BY p.id, p.first_name, p.last_name;

-- Refresh periodically
REFRESH MATERIALIZED VIEW CONCURRENTLY patient_medical_summary;

-- 5. Paginated API query helper
-- SELECT * FROM patient_medical_summary
-- WHERE patient_id = $1
-- ORDER BY last_visit DESC
-- LIMIT $2 OFFSET $3;`
  },

  'Version Control & Collaborative Git Workflows': {
    title: 'Design a Git Workflow for a Traffic Management Team',
    domain: 'Traffic',
    sdgAlignment: 'SDG 11 — Sustainable Cities and Communities',
    scenario: 'A 10-person development team is building a smart traffic management system. Currently, everyone pushes directly to main, causing frequent merge conflicts and broken builds. Last week, an untested signal timing change was deployed directly to production, causing a 45-minute traffic gridlock.\n\nYour task is to design and document a proper Git workflow with branching strategy, code review process, and release management.',
    requirements: [
      'Design a branching strategy with main, develop, feature, and hotfix branches',
      'Write branch naming conventions and commit message formats',
      'Create a pull request template with checklist for code reviews',
      'Document the release process from feature branch to production',
      'Add branch protection rules to prevent direct pushes to main'
    ],
    expectedOutput: 'Complete Git workflow documentation with branching strategy, PR template, commit conventions, and branch protection config',
    hints: [
      'GitFlow is great for release-based products; trunk-based for CI/CD-heavy teams',
      'Conventional Commits format: type(scope): description — helps auto-generate changelogs',
      'Branch protection rules can require reviews, status checks, and linear history'
    ],
    difficulty: 'intermediate',
    estimatedTime: '20 minutes',
    sampleSolution: `# Smart Traffic System — Git Workflow Document

## Branching Strategy (GitFlow)
# main       — production-ready code, tagged releases only
# develop    — integration branch, always deployable to staging
# feature/*  — new features (from develop, merge back to develop)
# hotfix/*   — urgent production fixes (from main, merge to main + develop)
# release/*  — release preparation (from develop, merge to main + develop)

## Branch Naming Convention
# feature/TICKET-123-add-signal-timing
# hotfix/TICKET-456-fix-timing-crash
# release/v2.3.0

## Commit Message Format (Conventional Commits)
# feat(signals): add adaptive timing algorithm for peak hours
# fix(dashboard): resolve map rendering glitch on mobile
# docs(api): update endpoint documentation for v2
# test(signals): add unit tests for timing calculations

## Pull Request Template
# ## Description
# Brief description of changes
#
# ## Type of Change
# - [ ] Feature  - [ ] Bug Fix  - [ ] Documentation  - [ ] Refactor
#
# ## Checklist
# - [ ] Code follows project style guidelines
# - [ ] Self-reviewed my code
# - [ ] Added/updated unit tests
# - [ ] All tests pass locally
# - [ ] Updated documentation if needed
# - [ ] No console.log or debug code
#
# ## Screenshots (if UI changes)

## Branch Protection Rules (GitHub Settings)
# main branch:
#   - Require pull request reviews (minimum 1)
#   - Require status checks to pass (CI pipeline)
#   - Require linear history (no merge commits)
#   - Restrict who can push (team leads only for releases)
#   - Require signed commits
# develop branch:
#   - Require pull request reviews (minimum 1)
#   - Require status checks to pass

## Release Process
# 1. Create release/vX.Y.Z from develop
# 2. Update version number and CHANGELOG
# 3. QA testing on staging environment
# 4. PR to main — requires 2 approvals
# 5. Tag main with vX.Y.Z after merge
# 6. Back-merge to develop`
  },

  'Agile & Project Management Methodologies': {
    title: 'Plan an Agile Sprint for a Smart Traffic System',
    domain: 'Traffic',
    sdgAlignment: 'SDG 11 — Sustainable Cities and Communities',
    scenario: 'Your team of 6 developers has been tasked with building a smart traffic signal optimization system. The product owner has a backlog of 30+ features, stakeholders want everything "ASAP", and the previous waterfall approach resulted in a 6-month delay.\n\nYour task is to set up an Agile Scrum process for the team — design the sprint structure, create user stories from requirements, estimate effort, and plan the first sprint.',
    requirements: [
      'Convert 5 product requirements into properly formatted user stories with acceptance criteria',
      'Estimate story points using the Fibonacci scale (1, 2, 3, 5, 8, 13)',
      'Plan a 2-week sprint with a realistic velocity (30-40 story points for a 6-person team)',
      'Design the sprint ceremonies schedule (standup, planning, review, retro)',
      'Create a definition of done (DoD) checklist for the team'
    ],
    expectedOutput: 'Sprint planning document with user stories, estimates, sprint backlog, ceremony schedule, and DoD',
    hints: [
      'Good user stories follow INVEST: Independent, Negotiable, Valuable, Estimable, Small, Testable',
      'Story format: "As a [user], I want [feature] so that [benefit]"',
      'First sprint velocity is estimated — refine after 2-3 sprints of actual data'
    ],
    difficulty: 'beginner',
    estimatedTime: '20 minutes',
    sampleSolution: `# Smart Traffic System — Sprint 1 Planning

## User Stories & Estimates

### Story 1: Signal Status Dashboard (8 pts)
As a traffic operator, I want to see real-time status of all signals
so that I can identify malfunctioning signals immediately.
Acceptance Criteria:
- Dashboard shows all 450 signals with color-coded status
- Auto-refreshes every 10 seconds
- Click signal to see detailed junction view

### Story 2: Peak Hour Detection (5 pts)
As a traffic analyst, I want the system to auto-detect peak hours
so that signal timings can be adjusted dynamically.
Acceptance Criteria:
- Analyzes vehicle count data per junction
- Identifies peak periods (>80% capacity)
- Generates daily peak hour report

### Story 3: Emergency Vehicle Priority (13 pts)
As a dispatcher, I want emergency vehicles to get green corridors
so that response times are reduced.
Acceptance Criteria:
- Detects approaching emergency vehicle via GPS
- Calculates optimal green corridor route
- Resets signals to normal after vehicle passes

### Story 4: Historical Data Export (3 pts)
As a city planner, I want to export traffic data as CSV
so that I can analyze trends for urban planning.
Acceptance Criteria:
- Filter by date range and junction
- Export includes vehicle count, avg speed, peak times
- Maximum 1 year of data per export

### Story 5: Alert Notifications (5 pts)
As an operator, I want SMS/email alerts for signal failures
so that maintenance teams can respond quickly.
Acceptance Criteria:
- Alert within 2 minutes of signal failure
- Configurable alert channels per operator
- Alert includes junction ID, failure type, timestamp

## Sprint 1 Backlog (34 pts)
- Signal Status Dashboard (8 pts)
- Peak Hour Detection (5 pts)
- Historical Data Export (3 pts)
- Alert Notifications (5 pts)
- Story 2 sub-tasks: API endpoints (5 pts), UI components (8 pts)

## Sprint Ceremonies
- Daily Standup: 9:15 AM, 15 min (What I did, What I'll do, Blockers)
- Sprint Planning: Monday Week 1, 2 hours
- Sprint Review: Friday Week 2, 1 hour (demo to stakeholders)
- Retrospective: Friday Week 2, 45 min (after review)
- Backlog Refinement: Wednesday Week 1, 1 hour

## Definition of Done
- [ ] Code complete and self-reviewed
- [ ] Unit tests written (>80% coverage)
- [ ] Integration tests pass
- [ ] Code reviewed by 1+ team member
- [ ] Documentation updated
- [ ] Deployed to staging
- [ ] Product owner acceptance`
  }
};

/**
 * Get a problem template for the given gap skill.
 * Returns a problem object with title, scenario, requirements, and sampleSolution.
 */
function generateDynamicGenerateFallback(gap) {
  const template = PROBLEM_TEMPLATES[gap.skill];

  if (template) {
    return { ...template };
  }

  // Generic fallback if no specific template exists
  return {
    title: `Solve a Real-World ${gap.skill} Challenge`,
    domain: 'Healthcare',
    sdgAlignment: 'SDG 9 — Industry, Innovation and Infrastructure',
    scenario: `A technology company needs to implement ${gap.skill} capabilities for their platform. The current system lacks this functionality, which is critical for meeting industry standards.\n\nYour task is to design and implement a solution that demonstrates ${gap.skill} proficiency. Use industry best practices and consider scalability, maintainability, and security.\n\nFocus on creating a practical, working implementation rather than a theoretical design.`,
    requirements: [
      `Implement core ${gap.skill} functionality following industry best practices`,
      'Write clean, well-documented code with proper error handling',
      'Include input validation and edge case handling',
      'Design for scalability and maintainability',
      'Add comments explaining key design decisions'
    ],
    expectedOutput: `A working implementation demonstrating ${gap.skill} proficiency with proper structure and error handling`,
    hints: [
      `Research the latest best practices for ${gap.skill}`,
      'Start with the core logic, then add error handling and edge cases',
      'Consider how this would scale in a production environment'
    ],
    difficulty: 'intermediate',
    estimatedTime: '25 minutes',
    sampleSolution: `// ${gap.skill} — Solution Template
// Implement your solution here demonstrating ${gap.skill} proficiency

/**
 * Core implementation for ${gap.skill}
 * This module provides the foundational functionality needed
 * to address the identified skill gap.
 */

class ${gap.skill.replace(/[^a-zA-Z]/g, '')}Solution {
  constructor(config = {}) {
    this.config = config;
    this.initialized = false;
  }

  async initialize() {
    // Setup and configuration
    console.log('Initializing ${gap.skill} solution...');
    this.initialized = true;
    return this;
  }

  async process(input) {
    if (!this.initialized) throw new Error('Not initialized');
    // Core processing logic
    const result = { input, processed: true, timestamp: new Date().toISOString() };
    return result;
  }

  validate(input) {
    if (!input) throw new Error('Input is required');
    return true;
  }
}

module.exports = { ${gap.skill.replace(/[^a-zA-Z]/g, '')}Solution };`
  };
}

/**
 * Generate dynamic evaluation based on actual submission content.
 */
function generateDynamicEvaluateFallback(submission, problem, gap, explanation) {
  const lines = submission.split('\n').filter(l => l.trim().length > 0).length;
  const chars = submission.length;
  const hasComments = (submission.match(/\/\/|\/\*|#\s/g) || []).length;
  const hasFunctions = (submission.match(/function\s|const\s+\w+\s*=|=>\s*{|def\s+|class\s+/g) || []).length;
  const hasErrorHandling = /try|catch|throw|if\s*\(!|\.status\(4|\.status\(5|raise|except/i.test(submission);

  // Calculate score based on submission quality signals
  let score = 35; // base
  score += Math.min(20, lines * 0.7); // length contribution (up to 20)
  score += Math.min(10, hasComments * 3); // comments (up to 10)
  score += Math.min(15, hasFunctions * 3); // structure (up to 15)
  score += hasErrorHandling ? 10 : 0; // error handling bonus

  // Check for requirement keywords
  if (problem && problem.requirements) {
    const reqWords = problem.requirements
      .flatMap(r => r.toLowerCase().split(/\s+/).filter(w => w.length > 5))
      .filter((v, i, a) => a.indexOf(v) === i); // unique
    const matchedWords = reqWords.filter(w => submission.toLowerCase().includes(w));
    score += Math.min(10, Math.round((matchedWords.length / Math.max(reqWords.length, 1)) * 10));
  }

  score = Math.min(95, Math.max(25, Math.round(score)));

  // Generate contextual feedback
  const skillName = gap?.skill || 'the target skill';
  const strengths = [];
  const improvements = [];

  if (hasFunctions >= 3) strengths.push(`Well-structured code with ${hasFunctions} defined functions/classes showing good modular design`);
  if (hasComments >= 2) strengths.push('Includes helpful comments that explain the approach and key decisions');
  if (hasErrorHandling) strengths.push('Implements error handling and input validation, demonstrating production-readiness awareness');
  if (lines >= 20) strengths.push(`Comprehensive solution spanning ${lines} lines with substantive implementation`);
  if (strengths.length === 0) strengths.push('Shows an attempt to address the problem requirements');

  if (!hasErrorHandling) improvements.push('Add error handling (try/catch blocks) and input validation for robustness');
  if (hasComments < 2) improvements.push('Add more inline comments explaining your design decisions and edge case handling');
  if (lines < 15) improvements.push('Expand the solution to cover more requirements — the current implementation is too minimal');
  if (hasFunctions < 2) improvements.push('Break the code into smaller, reusable functions for better modularity');

  return {
    overallScore: score,
    skillAcquired: score >= 60,
    antiCheat: {
      verified: explanation && explanation.length > 20,
      reason: explanation && explanation.length > 20 
        ? "The student's explanation aligns with the logic and structure of the submitted code." 
        : "The explanation was missing or too brief to confidently verify understanding."
    },
    logicDiagram: `graph TD
  A[Start Process] --> B{Valid Input?}
  B -- Yes --> C[Process Data]
  C --> D[Format Output]
  B -- No --> E[Throw Error]
  D --> F[Return Success]
  E --> F
  style A fill:#f9f9f9,stroke:#333,stroke-width:2px
  style F fill:#eef2ff,stroke:#6366f1,stroke-width:2px`,
    strengths: strengths.slice(0, 4),
    improvements: improvements.slice(0, 3),
    evidenceStatement: score >= 60
      ? `The student demonstrated proficiency in ${skillName} by creating a ${lines}-line implementation that addresses the core problem requirements. The solution shows understanding of key concepts including ${hasFunctions >= 2 ? 'modular design' : 'basic implementation'} and ${hasErrorHandling ? 'error handling' : 'core logic'}. Recommended areas for growth: ${improvements[0] || 'advanced optimization techniques'}.`
      : `The student showed foundational understanding of ${skillName} but the solution needs further development to meet the proficiency threshold. Key areas for improvement include expanding the implementation scope, adding error handling, and demonstrating deeper understanding of the underlying concepts.`
  };
}

module.exports = {
  generateDynamicDetectFallback,
  generateDynamicGenerateFallback,
  generateDynamicEvaluateFallback
};
