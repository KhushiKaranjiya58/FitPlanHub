import express from 'express';
import FitnessPlan from '../models/FitnessPlan.js';
import User from '../models/User.js';
import { authenticate, isTrainer } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Get trainer's own plans (must be before /:id to avoid route conflicts)
router.get('/trainer/my-plans', authenticate, isTrainer, async (req, res) => {
  try {
    const plans = await FitnessPlan.find({ trainer: req.user._id })
      .populate('trainer', 'name email')
      .sort({ createdAt: -1 });
    res.json(plans);
  } catch (error) {
    console.error('Get trainer plans error:', error);
    res.status(500).json({ message: 'Server error fetching your plans' });
  }
});

// Get plans by trainer ID (public)
router.get('/trainer/:trainerId', async (req, res) => {
  try {
    const { trainerId } = req.params;
    const plans = await FitnessPlan.find({ trainer: trainerId })
      .populate('trainer', 'name email')
      .sort({ createdAt: -1 });
    res.json(plans);
  } catch (error) {
    console.error('Get trainer plans error:', error);
    res.status(500).json({ message: 'Server error fetching trainer plans' });
  }
});

// Get all fitness plans (public - preview only)
router.get('/', async (req, res) => {
  try {
    const plans = await FitnessPlan.find().populate('trainer', 'name email').sort({ createdAt: -1 });
    
    // Get user's subscriptions if authenticated
    let subscribedPlanIds = [];
    if (req.headers.authorization) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        if (user) {
          subscribedPlanIds = (user.subscriptions || []).map(sub => sub.plan.toString());
        }
      } catch (error) {
        // Invalid token - continue without subscription info
      }
    }

    // Return preview for all plans (full details only if subscribed)
    const plansWithAccess = plans.map(plan => {
      const isSubscribed = subscribedPlanIds.includes(plan._id.toString());
      if (isSubscribed) {
        return plan;
      }
      return {
        _id: plan._id,
        title: plan.title,
        trainer: plan.trainer,
        price: plan.price,
        duration: plan.duration,
        createdAt: plan.createdAt,
        hasAccess: false,
        preview: true,
      };
    });

    res.json(plansWithAccess);
  } catch (error) {
    console.error('Get plans error:', error);
    // Handle database connection errors
    if (error.name === 'MongoServerError' || error.message?.includes('MongoDB')) {
      return res.status(503).json({ 
        message: 'Database connection error. Please try again later.',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
    res.status(500).json({ 
      message: 'Server error fetching plans',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get single fitness plan (with access control)
router.get('/:id', async (req, res) => {
  try {
    const plan = await FitnessPlan.findById(req.params.id).populate('trainer', 'name email');
    if (!plan) {
      return res.status(404).json({ message: 'Fitness plan not found' });
    }

    // Check if user is authenticated and subscribed
    let hasAccess = false;
    if (req.headers.authorization) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);
        
        if (user) {
          // Check if user is subscribed to this plan
          hasAccess = user.subscriptions.some(
            sub => sub.plan.toString() === plan._id.toString()
          );
          
          // Trainers can see their own plans
          if (user.role === 'trainer' && plan.trainer._id.toString() === user._id.toString()) {
            hasAccess = true;
          }
        }
      } catch (error) {
        // Invalid token or user not found - no access
        hasAccess = false;
      }
    }

    // Return preview or full details based on access
    if (hasAccess) {
      res.json(plan);
    } else {
      // Return preview only
      res.json({
        _id: plan._id,
        title: plan.title,
        trainer: plan.trainer,
        price: plan.price,
        duration: plan.duration,
        createdAt: plan.createdAt,
        hasAccess: false,
        preview: true,
      });
    }
  } catch (error) {
    console.error('Get plan error:', error);
    res.status(500).json({ message: 'Server error fetching plan' });
  }
});

// Create fitness plan (trainer only)
router.post('/', authenticate, isTrainer, async (req, res) => {
  try {
    const { title, description, price, duration } = req.body;

    // Validation
    if (!title || !description || price === undefined || !duration) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    if (price < 0) {
      return res.status(400).json({ message: 'Price cannot be negative' });
    }

    if (duration < 1) {
      return res.status(400).json({ message: 'Duration must be at least 1 day' });
    }

    const plan = await FitnessPlan.create({
      title,
      description,
      price: Number(price),
      duration: Number(duration),
      trainer: req.user._id,
    });

    const populatedPlan = await FitnessPlan.findById(plan._id).populate('trainer', 'name email');

    res.status(201).json({
      message: 'Fitness plan created successfully',
      plan: populatedPlan,
    });
  } catch (error) {
    console.error('Create plan error:', error);
    res.status(500).json({ message: 'Server error creating plan' });
  }
});

// Update fitness plan (trainer only, own plans)
router.put('/:id', authenticate, isTrainer, async (req, res) => {
  try {
    const { title, description, price, duration } = req.body;

    const plan = await FitnessPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: 'Fitness plan not found' });
    }

    // Check if the plan belongs to the trainer
    if (plan.trainer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own plans' });
    }

    // Update fields
    if (title) plan.title = title;
    if (description) plan.description = description;
    if (price !== undefined) {
      if (price < 0) {
        return res.status(400).json({ message: 'Price cannot be negative' });
      }
      plan.price = Number(price);
    }
    if (duration !== undefined) {
      if (duration < 1) {
        return res.status(400).json({ message: 'Duration must be at least 1 day' });
      }
      plan.duration = Number(duration);
    }

    plan.updatedAt = Date.now();
    await plan.save();

    const populatedPlan = await FitnessPlan.findById(plan._id).populate('trainer', 'name email');

    res.json({
      message: 'Fitness plan updated successfully',
      plan: populatedPlan,
    });
  } catch (error) {
    console.error('Update plan error:', error);
    res.status(500).json({ message: 'Server error updating plan' });
  }
});

// Delete fitness plan (trainer only, own plans)
router.delete('/:id', authenticate, isTrainer, async (req, res) => {
  try {
    const plan = await FitnessPlan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ message: 'Fitness plan not found' });
    }

    // Check if the plan belongs to the trainer
    if (plan.trainer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own plans' });
    }

    await FitnessPlan.findByIdAndDelete(req.params.id);

    res.json({ message: 'Fitness plan deleted successfully' });
  } catch (error) {
    console.error('Delete plan error:', error);
    res.status(500).json({ message: 'Server error deleting plan' });
  }
});

export default router;

