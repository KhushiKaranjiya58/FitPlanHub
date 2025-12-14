import express from 'express';
import FitnessPlan from '../models/FitnessPlan.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get personalized feed for logged-in user
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;

    // Get user with subscriptions and following
    const user = await User.findById(userId);

    // Get plans from trainers the user follows
    const followedTrainerIds = user.following || [];
    const plansFromFollowedTrainers = await FitnessPlan.find({
      trainer: { $in: followedTrainerIds },
    })
      .populate('trainer', 'name email')
      .sort({ createdAt: -1 });

    // Get user's subscribed plans
    const subscribedPlanIds = (user.subscriptions || []).map(sub => sub.plan);
    const subscribedPlans = await FitnessPlan.find({
      _id: { $in: subscribedPlanIds },
    })
      .populate('trainer', 'name email')
      .sort({ createdAt: -1 });

    // Mark which plans are subscribed
    const feedItems = plansFromFollowedTrainers.map(plan => ({
      ...plan.toObject(),
      isSubscribed: subscribedPlanIds.some(id => id.toString() === plan._id.toString()),
      source: 'followed_trainer',
    }));

    // Add subscribed plans that might not be from followed trainers
    subscribedPlans.forEach(plan => {
      const exists = feedItems.some(item => item._id.toString() === plan._id.toString());
      if (!exists) {
        feedItems.push({
          ...plan.toObject(),
          isSubscribed: true,
          source: 'subscribed',
        });
      }
    });

    // Sort by creation date (newest first)
    feedItems.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      feed: feedItems,
      stats: {
        followedTrainers: followedTrainerIds.length,
        subscribedPlans: subscribedPlanIds.length,
        feedItems: feedItems.length,
      },
    });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({ message: 'Server error fetching feed' });
  }
});

export default router;

