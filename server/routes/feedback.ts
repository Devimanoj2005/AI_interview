import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { InterviewSession as Interview, InterviewFeedback as Feedback } from '../models.js';

const router = express.Router();

// POST /api/feedback — save feedback for a session
router.post('/', authMiddleware, async (req, res) => {
  try {
    const {
      interviewId,
      overallScore,
      technicalScore,
      communicationScore,
      confidenceScore,
      problemSolvingScore,
      clarityScore,
      depthScore,
      question_scores,
      summary,
      strengths,
      weaknesses,
      suggestions,
    } = req.body;

    if (!interviewId) {
      return res.status(400).json({ msg: 'interviewId is required' });
    }

    // Verify ownership
    const interview = await Interview.findOne({ _id: interviewId, user_id: req.user.id });
    if (!interview) {
      return res.status(404).json({ msg: 'Interview not found' });
    }

    const newFeedback = new Feedback({
      session_id: interviewId,
      user_id: req.user.id,
      overall_score: overallScore,
      technical_score: technicalScore,
      communication_score: communicationScore,
      confidence_score: confidenceScore,
      problem_solving_score: problemSolvingScore,
      clarity_score: clarityScore,
      depth_score: depthScore,
      question_scores: question_scores || [],
      summary: summary,
      strengths: strengths || [],
      weaknesses: weaknesses || [],
      suggestions: suggestions || [],
    });

    const feedback = await newFeedback.save();

    // Mark interview as completed and update overall score
    await Interview.findByIdAndUpdate(interviewId, {
      $set: { status: 'completed', completed_at: new Date() },
    });

    res.json(feedback);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// GET /api/feedback/:interviewId
router.get('/:interviewId', authMiddleware, async (req, res) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.interviewId, user_id: req.user.id });
    if (!interview) {
      return res.status(404).json({ msg: 'Interview not found' });
    }

    const feedback = await Feedback.findOne({ session_id: req.params.interviewId });
    if (!feedback) {
      return res.status(404).json({ msg: 'Feedback not found' });
    }

    res.json(feedback);
  } catch (err: any) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

export default router;
