const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authRequired, signToken } = require('../middleware/auth');

const router = express.Router();

// ─── POST /auth/signup ───────────────────────────────
router.post('/signup',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
    body('firstName').trim().notEmpty().isLength({ max: 50 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: errors.array()[0].msg, fields: errors.array() });
      }

      const { email, password, firstName, lastName } = req.body;

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ error: 'Cet email est déjà utilisé' });
      }

      const user = await User.create({ email, password, firstName, lastName });
      const token = signToken(user._id);

      res.status(201).json({ user: user.toPublic(), token });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /auth/signin ───────────────────────────────
router.post('/signin',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().notEmpty(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Email ou mot de passe invalide' });
      }

      const { email, password } = req.body;

      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ error: 'Email ou mot de passe invalide' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Email ou mot de passe invalide' });
      }

      const token = signToken(user._id);
      res.json({ user: user.toPublic(), token });
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /auth/me ───────────────────────────────
router.get('/me', authRequired, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

// ─── PATCH /auth/onboarding ───────────────────────────────
router.patch('/onboarding', authRequired,
  async (req, res, next) => {
    try {
      const { profile, preferences } = req.body;
      const user = req.user;

      if (profile) {
        user.profile = { ...user.profile.toObject(), ...profile };
      }
      if (preferences) {
        user.preferences = { ...user.preferences.toObject(), ...preferences };
      }

      user.computeDerivedProfile();
      user.onboardingDone = true;
      await user.save();

      res.json({ user: user.toPublic() });
    } catch (err) {
      next(err);
    }
  }
);

// ─── PATCH /auth/preferences ───────────────────────────────
router.patch('/preferences', authRequired,
  async (req, res, next) => {
    try {
      const { preferences, profile, firstName, lastName } = req.body;
      const user = req.user;

      if (firstName) user.firstName = firstName;
      if (lastName !== undefined) user.lastName = lastName;
      if (profile) {
        user.profile = { ...user.profile.toObject(), ...profile };
        user.computeDerivedProfile();
      }
      if (preferences) {
        user.preferences = { ...user.preferences.toObject(), ...preferences };
      }

      await user.save();
      res.json({ user: user.toPublic() });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /auth/skip-onboarding ───────────────────────────────
router.post('/skip-onboarding', authRequired, async (req, res, next) => {
  try {
    req.user.onboardingDone = true;
    await req.user.save();
    res.json({ user: req.user.toPublic() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
