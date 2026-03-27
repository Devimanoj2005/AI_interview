import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { InterviewSession as Interview, InterviewFeedback as Feedback } from '../models';

const router = express.Router();

// POST /api/interviews — create a new session
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { role, level, techStack } = req.body;
    if (!role || !level) {
      return res.status(400).json({ msg: 'Role and level are required' });
    }

    const newInterview = new Interview({
      user_id: req.user.id,
      role,
      level,
      tech_stack: techStack || [],
    });

    const interview = await newInterview.save();
    res.json(interview);
  } catch (err) {
    console.error(err instanceof Error ? err.message : 'Unknown error');
    res.status(500).send('Server Error');
  }
});

// GET /api/interviews — list sessions for the logged-in user (paginated)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(String(req.query.page || 1), 10);
    const limit = parseInt(String(req.query.limit || 50), 10);
    const skip = (page - 1) * limit;

    const [interviews, total] = await Promise.all([
      Interview.find({ user_id: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Interview.countDocuments({ user_id: req.user.id }),
    ]);

    res.json({
      interviews,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error(err instanceof Error ? err.message : 'Unknown error');
    res.status(500).send('Server Error');
  }
});

// GET /api/interviews/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!interview) {
      return res.status(404).json({ msg: 'Interview not found' });
    }
    res.json(interview);
  } catch (err) {
    console.error(err instanceof Error ? err.message : 'Unknown error');
    res.status(500).send('Server Error');
  }
});

// PATCH /api/interviews/:id — update (status, duration, transcript, etc.)
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const interview = await Interview.findOneAndUpdate(
      { _id: req.params.id, user_id: req.user.id },
      { $set: req.body },
      { new: true }
    );
    if (!interview) {
      return res.status(404).json({ msg: 'Interview not found' });
    }
    res.json(interview);
  } catch (err) {
    console.error(err instanceof Error ? err.message : 'Unknown error');
    res.status(500).send('Server Error');
  }
});

// DELETE /api/interviews/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const interview = await Interview.findOneAndDelete({ _id: req.params.id, user_id: req.user.id });
    if (!interview) {
      return res.status(404).json({ msg: 'Interview not found' });
    }
    await Feedback.deleteMany({ interviewId: req.params.id });
    res.json({ msg: 'Interview deleted' });
  } catch (err) {
    console.error(err instanceof Error ? err.message : 'Unknown error');
    res.status(500).send('Server Error');
  }
});

export default router;
