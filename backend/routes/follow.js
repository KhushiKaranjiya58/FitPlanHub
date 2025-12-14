import express from 'express';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Follow a trainer
router.post('/:trainerId', authenticate, async (req, res) => {
  try {
    const { trainerId } = req.params;
    const userId = req.user._id;

    // Check if user is trying to follow themselves
    if (trainerId === userId.toString()) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    // Check if trainer exists and is actually a trainer
    const trainer = await User.findById(trainerId);
    if (!trainer) {
      return res.status(404).json({ message: 'Trainer not found' });
    }

    if (trainer.role !== 'trainer') {
      return res.status(400).json({ message: 'User is not a trainer' });
    }

    // Get current user
    const user = await User.findById(userId);

    // Check if already following
    if (user.following.includes(trainerId)) {
      return res.status(400).json({ message: 'You are already following this trainer' });
    }

    // Add to following list
    user.following.push(trainerId);
    await user.save();

    res.status(200).json({
      message: 'Successfully followed trainer',
      trainer: {
        id: trainer._id,
        name: trainer.name,
        email: trainer.email,
      },
    });
  } catch (error) {
    console.error('Follow error:', error);
    res.status(500).json({ message: 'Server error following trainer' });
  }
});

// Unfollow a trainer
router.delete('/:trainerId', authenticate, async (req, res) => {
  try {
    const { trainerId } = req.params;
    const userId = req.user._id;

    const user = await User.findById(userId);

    // Check if following
    if (!user.following.includes(trainerId)) {
      return res.status(400).json({ message: 'You are not following this trainer' });
    }

    // Remove from following list
    user.following = user.following.filter(
      id => id.toString() !== trainerId
    );
    await user.save();

    res.status(200).json({
      message: 'Successfully unfollowed trainer',
    });
  } catch (error) {
    console.error('Unfollow error:', error);
    res.status(500).json({ message: 'Server error unfollowing trainer' });
  }
});

// Get list of trainers user follows
router.get('/following', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('following', 'name email role');

    res.json({
      following: user.following || [],
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Server error fetching following list' });
  }
});

// Check if user is following a trainer
router.get('/check/:trainerId', authenticate, async (req, res) => {
  try {
    const { trainerId } = req.params;
    const user = await User.findById(req.user._id);
    
    const isFollowing = user.following.some(
      id => id.toString() === trainerId
    );

    res.json({ isFollowing });
  } catch (error) {
    console.error('Check follow error:', error);
    res.status(500).json({ message: 'Server error checking follow status' });
  }
});

export default router;

