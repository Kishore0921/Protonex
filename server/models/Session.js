const mongoose = require('mongoose');

const gapSchema = new mongoose.Schema({
  skill: String,
  category: String,
  severity: { type: String, enum: ['critical', 'high', 'medium'] },
  industryDemand: String,
  reason: String,
});

const problemSchema = new mongoose.Schema({
  title: String,
  domain: String,
  sdgAlignment: String,
  scenario: String,
  requirements: [String],
  expectedOutput: String,
  hints: [String],
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'] },
  estimatedTime: String,
  sampleSolution: String,
});

const evaluationSchema = new mongoose.Schema({
  overallScore: Number,
  skillAcquired: Boolean,
  strengths: [String],
  improvements: [String],
  evidenceStatement: String,
});

const sessionSchema = new mongoose.Schema({
  syllabusText: { type: String, required: true },
  syllabusName: String,
  detectedGaps: [gapSchema],
  coveragePercentage: Number,
  totalSkillsAnalyzed: Number,
  selectedGap: gapSchema,
  generatedProblem: problemSchema,
  submission: {
    content: String,
    submittedAt: Date,
  },
  evaluation: evaluationSchema,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Session', sessionSchema);
