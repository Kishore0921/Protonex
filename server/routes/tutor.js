const express = require('express');
const router = express.Router();
const { callOpenAI } = require('../services/openai');

router.post('/', async (req, res) => {
  try {
    const { code, question, problemTitle, skill } = req.body;

    if (!code || !question) {
      return res.status(400).json({ error: 'code and question are required' });
    }

    const systemPrompt = `You are a Socratic AI Tutor for an adaptive learning platform.
The student is trying to solve a problem titled: "${problemTitle || 'Challenge'}" testing the skill "${skill || 'Unknown'}".
Their current code:
\`\`\`javascript
${code}
\`\`\`

Your goal is to guide them using the Socratic method. DO NOT give direct answers, and DO NOT write the code for them.
Instead, analyze their code and their question, then provide a subtle hint or ask a guiding question that helps them discover the solution themselves.
Keep your response supportive, concise, and limited to 2-3 sentences.
You MUST output in valid JSON format with exactly one key "reply", like this: { "reply": "your message here" }`;

    const userPrompt = `Student asks: ${question}`;

    try {
      const result = await callOpenAI(systemPrompt, userPrompt);
      res.json({ reply: result.reply });
    } catch (aiError) {
      console.warn('OpenAI failed for tutor, using fallback:', aiError.message);
      res.json({ reply: "It seems my connection is interrupted, but as a hint: have you double-checked your logic against the problem requirements? Sometimes taking a step back helps!" });
    }
  } catch (error) {
    console.error('Tutor error:', error);
    res.status(500).json({ error: 'Tutor request failed' });
  }
});

module.exports = router;
