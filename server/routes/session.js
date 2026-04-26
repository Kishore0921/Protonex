const express = require('express');
const router = express.Router();
const Session = require('../models/Session');

// Create a new session
router.post('/', async (req, res) => {
  try {
    const { syllabusText, syllabusName } = req.body;

    if (!syllabusText || syllabusText.trim().length === 0) {
      return res.status(400).json({ error: 'Syllabus text is required' });
    }

    const session = new Session({
      syllabusText: syllabusText.trim(),
      syllabusName: syllabusName || 'Uploaded Syllabus',
    });

    await session.save();

    res.status(201).json({
      sessionId: session._id,
      createdAt: session.createdAt,
    });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Get session by ID
router.get('/:id', async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    res.json(session);
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ error: 'Failed to retrieve session' });
  }
});

module.exports = router;
