import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { User } from '../models';

const router = express.Router();

// GET /api/user/profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    } else {
      console.error(String(err));
    }
    res.status(500).send('Server Error');
  }
});

// PATCH /api/user/profile
router.patch('/profile', authMiddleware, async (req, res) => {
  try {
    const ObjectUpdates: any = {};
    if (req.body.name !== undefined) ObjectUpdates.name = req.body.name;
    if (req.body.avatarUrl !== undefined) ObjectUpdates.avatar_url = req.body.avatarUrl;
    if (req.body.skills !== undefined) ObjectUpdates.skills = req.body.skills;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: ObjectUpdates },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    } else {
      console.error(String(err));
    }
    res.status(500).send('Server Error');
  }
});

export default router;
