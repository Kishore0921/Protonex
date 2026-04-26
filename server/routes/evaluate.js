const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const { callOpenAI } = require('../services/openai');
const { getEvaluatePrompt } = require('../services/prompts');
const { generateDynamicEvaluateFallback } = require('../services/dynamicFallback');

router.post('/', async (req, res) => {
  try {
    const { sessionId, submission, problem, gap, explanation } = req.body;

    if (!sessionId || !submission || !problem || !gap || !explanation) {
      return res.status(400).json({ error: 'sessionId, submission, problem, gap, and explanation are required' });
    }

    let result;

    try {
      const systemPrompt = getEvaluatePrompt();
      const userPrompt = `TARGET SKILL: ${gap.skill} (${gap.category})\n\nCHALLENGE:\nTitle: ${problem.title}\nRequirements:\n${problem.requirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}\nExpected Output: ${problem.expectedOutput}\n\nSTUDENT SUBMISSION:\n${submission}\n\nSTUDENT LOGIC EXPLANATION:\n${explanation}`;

      result = await callOpenAI(systemPrompt, userPrompt);
    } catch (aiError) {
      console.warn('OpenAI failed, using dynamic fallback:', aiError.message);
      // Dynamic fallback: evaluates based on actual submission content
      result = generateDynamicEvaluateFallback(submission, problem, gap, explanation);
    }

    // Update session
    await Session.findByIdAndUpdate(sessionId, {
      submission: {
        content: submission,
        submittedAt: new Date(),
      },
      evaluation: result,
    });

    res.json({
      sessionId,
      evaluation: result,
    });
  } catch (error) {
    console.error('Evaluate error:', error);
    res.status(500).json({ error: 'Evaluation failed' });
  }
});

module.exports = router;
