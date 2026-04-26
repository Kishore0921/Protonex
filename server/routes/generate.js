const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const { callOpenAI } = require('../services/openai');
const { getGeneratePrompt } = require('../services/prompts');
const { generateDynamicGenerateFallback } = require('../services/dynamicFallback');

router.post('/', async (req, res) => {
  try {
    const { sessionId, gap } = req.body;

    if (!sessionId || !gap) {
      return res.status(400).json({ error: 'sessionId and gap are required' });
    }

    let result;

    try {
      const systemPrompt = getGeneratePrompt();
      const userPrompt = `SKILL GAP TO ADDRESS:\nSkill: ${gap.skill}\nCategory: ${gap.category}\nSeverity: ${gap.severity}\nIndustry Demand: ${gap.industryDemand}\nReason: ${gap.reason}\n\nGenerate a compelling real-world problem that directly teaches this SPECIFIC skill: "${gap.skill}". The problem MUST be unique to this exact skill and NOT reusable for other skills.`;

      result = await callOpenAI(systemPrompt, userPrompt);
    } catch (aiError) {
      console.warn('OpenAI failed, using dynamic fallback:', aiError.message);
      // Dynamic fallback: generates problem specific to the selected gap
      result = generateDynamicGenerateFallback(gap);
    }

    // Update session
    await Session.findByIdAndUpdate(sessionId, {
      selectedGap: gap,
      generatedProblem: result,
    });

    res.json({
      sessionId,
      problem: result,
    });
  } catch (error) {
    console.error('Generate error:', error);
    res.status(500).json({ error: 'Problem generation failed' });
  }
});

module.exports = router;
