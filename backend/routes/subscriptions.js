import express from 'express';
import User from '../models/User.js';
import FitnessPlan from '../models/FitnessPlan.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Subscribe to a plan (simulate payment)
router.post('/:planId', authenticate, async (req, res) => {
  try {
    const { planId } = req.params;
    const userId = req.user._id;

    // Check if user is a trainer (trainers can't subscribe to plans)
    if (req.user.role === 'trainer') {
      return res.status(403).json({ message: 'Trainers cannot subscribe to plans' });
    }

    // Check if plan exists
    const plan = await FitnessPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({ message: 'Fitness plan not found' });
    }

    // Get user with subscriptions
    const user = await User.findById(userId);
    
    // Check if already subscribed
    const isSubscribed = user.subscriptions.some(
      sub => sub.plan.toString() === planId
    );

    if (isSubscribed) {
      return res.status(400).json({ message: 'You are already subscribed to this plan' });
    }

    // Add subscription (simulate payment - no real payment gateway)
    user.subscriptions.push({
      plan: planId,
      subscribedAt: new Date(),
    });

    await user.save();

    res.status(200).json({
      message: 'Successfully subscribed to plan',
      subscription: {
        plan: planId,
        subscribedAt: user.subscriptions[user.subscriptions.length - 1].subscribedAt,
      },
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ message: 'Server error subscribing to plan' });
  }
});

// Get user's subscriptions
router.get('/my-subscriptions', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'subscriptions.plan',
        populate: {
          path: 'trainer',
          select: 'name email',
        },
      });

    res.json({
      subscriptions: user.subscriptions || [],
    });
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ message: 'Server error fetching subscriptions' });
  }
});

// Check if user is subscribed to a plan
router.get('/check/:planId', authenticate, async (req, res) => {
  try {
    const { planId } = req.params;
    const user = await User.findById(req.user._id);
    
    const isSubscribed = user.subscriptions.some(
      sub => sub.plan.toString() === planId
    );

    res.json({ isSubscribed });
  } catch (error) {
    console.error('Check subscription error:', error);
    res.status(500).json({ message: 'Server error checking subscription' });
  }
});

export default router;

