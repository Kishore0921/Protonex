require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const sessionRoutes = require('./routes/session');
const detectRoutes = require('./routes/detect');
const generateRoutes = require('./routes/generate');
const evaluateRoutes = require('./routes/evaluate');
const tutorRoutes = require('./routes/tutor');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/session', sessionRoutes);
app.use('/api/detect', detectRoutes);
app.use('/api/generate', generateRoutes);
app.use('/api/evaluate', evaluateRoutes);
app.use('/api/tutor', tutorRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve sample syllabi
const sampleSyllabi = require('./data/sample_syllabi.json');
app.get('/api/syllabi', (req, res) => {
  const summaries = sampleSyllabi.syllabi.map((s) => ({
    id: s.id,
    name: s.name,
    university: s.university,
    year: s.year,
  }));
  res.json(summaries);
});

app.get('/api/syllabi/:id', (req, res) => {
  const syllabus = sampleSyllabi.syllabi.find((s) => s.id === req.params.id);
  if (!syllabus) return res.status(404).json({ error: 'Syllabus not found' });
  res.json(syllabus);
});

// Connect to MongoDB and start server
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/vantedge';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 VantEdge API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    // Start without DB for demo resilience
    app.listen(PORT, () => {
      console.log(`⚠️  VantEdge API running on http://localhost:${PORT} (NO DATABASE)`);
    });
  });
