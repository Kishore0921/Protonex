const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const { callOpenAI } = require('../services/openai');
const { getDetectPrompt } = require('../services/prompts');
const industrySkills = require('../data/industry_skills.json');
const { generateDynamicDetectFallback } = require('../services/dynamicFallback');

router.post('/', async (req, res) => {
  try {
    const { sessionId, syllabusText } = req.body;

    if (!sessionId || !syllabusText) {
      return res.status(400).json({ error: 'sessionId and syllabusText are required' });
    }

    let result;

    try {
      const systemPrompt = getDetectPrompt();
      const userPrompt = `SYLLABUS:\n${syllabusText}\n\nINDUSTRY SKILL REQUIREMENTS:\n${JSON.stringify(industrySkills, null, 2)}`;

      result = await callOpenAI(systemPrompt, userPrompt);
    } catch (aiError) {
      console.warn('OpenAI failed, using dynamic fallback:', aiError.message);
      // Dynamic fallback: analyzes actual syllabus content instead of returning static data
      result = generateDynamicDetectFallback(syllabusText, industrySkills);
    }

    // Update session with detected gaps
    await Session.findByIdAndUpdate(sessionId, {
      detectedGaps: result.gaps,
      coveragePercentage: result.coveragePercentage,
      totalSkillsAnalyzed: result.totalSkillsAnalyzed,
    });

    res.json({
      sessionId,
      gaps: result.gaps,
      coveragePercentage: result.coveragePercentage,
      totalSkillsAnalyzed: result.totalSkillsAnalyzed,
    });
  } catch (error) {
    console.error('Detect error:', error);
    res.status(500).json({ error: 'Gap detection failed' });
  }
});

module.exports = router;
