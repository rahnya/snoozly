const express = require('express');
const { body, validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const Capsule = require('../models/Capsule');
const User = require('../models/User');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// ─── POST /reservations ─── créer une réservation ─────
router.post('/',
  authRequired,
  [
    body('capsuleId').isMongoId(),
    body('startsAt').isISO8601(),
    body('duration').isIn([20, 30, 45, 60]),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ error: 'Données invalides', fields: errors.array() });
      }

      const { capsuleId, startsAt, duration, ambiance, light, moodBefore } = req.body;

      const capsule = await Capsule.findById(capsuleId);
      if (!capsule) return res.status(404).json({ error: 'Capsule introuvable' });

      const start = new Date(startsAt);
      const end = new Date(start.getTime() + duration * 60 * 1000);

      // Conflict check
      const conflict = await Reservation.findOne({
        capsule: capsuleId,
        status: { $in: ['scheduled', 'active'] },
        $or: [
          { startsAt: { $lt: end, $gte: start } },
          { endsAt: { $gt: start, $lte: end } },
          { startsAt: { $lte: start }, endsAt: { $gte: end } },
        ],
      });

      if (conflict) {
        return res.status(409).json({ error: 'Ce créneau est déjà réservé' });
      }

      const price = +(duration * capsule.pricePerMinute).toFixed(2);

      const reservation = await Reservation.create({
        user: req.user._id,
        capsule: capsuleId,
        startsAt: start,
        duration,
        price,
        ambiance: ambiance || req.user.preferences.preferredAmbiance,
        light: light || req.user.preferences.preferredLight,
        moodBefore: moodBefore || null,
      });

      const populated = await reservation.populate('capsule');
      res.status(201).json({ reservation: populated });
    } catch (err) {
      next(err);
    }
  }
);

// ─── GET /reservations ─── mes réservations ─────
router.get('/', authRequired, async (req, res, next) => {
  try {
    const { status = 'all' } = req.query;
    const filter = { user: req.user._id };

    if (status === 'upcoming') {
      filter.status = { $in: ['scheduled', 'active'] };
      filter.endsAt = { $gte: new Date() };
    } else if (status === 'past') {
      filter.status = 'completed';
    }

    const reservations = await Reservation.find(filter)
      .populate('capsule')
      .sort({ startsAt: -1 })
      .lean();

    res.json({ reservations });
  } catch (err) {
    next(err);
  }
});

// ─── GET /reservations/:id ─── détail ─────
router.get('/:id', authRequired, async (req, res, next) => {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('capsule');

    if (!reservation) {
      return res.status(404).json({ error: 'Réservation introuvable' });
    }
    res.json({ reservation });
  } catch (err) {
    next(err);
  }
});

// ─── POST /reservations/:id/start ─── start session ─────
router.post('/:id/start', authRequired, async (req, res, next) => {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!reservation) return res.status(404).json({ error: 'Introuvable' });
    if (reservation.status !== 'scheduled') {
      return res.status(400).json({ error: 'Session déjà démarrée ou terminée' });
    }

    reservation.status = 'active';
    await reservation.save();

    res.json({ reservation });
  } catch (err) {
    next(err);
  }
});

// ─── POST /reservations/:id/extend ─── prolonger ─────
router.post('/:id/extend',
  authRequired,
  [body('addMinutes').isIn([15, 30])],
  async (req, res, next) => {
    try {
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        user: req.user._id,
      }).populate('capsule');

      if (!reservation) return res.status(404).json({ error: 'Introuvable' });
      if (reservation.status !== 'active') {
        return res.status(400).json({ error: 'Session non active' });
      }

      const { addMinutes } = req.body;
      const newEnd = new Date(reservation.endsAt.getTime() + addMinutes * 60 * 1000);

      // Conflict check
      const conflict = await Reservation.findOne({
        _id: { $ne: reservation._id },
        capsule: reservation.capsule._id,
        status: { $in: ['scheduled', 'active'] },
        startsAt: { $lt: newEnd, $gte: reservation.endsAt },
      });

      if (conflict) {
        return res.status(409).json({ error: 'La capsule est réservée juste après' });
      }

      reservation.duration += addMinutes;
      reservation.endsAt = newEnd;
      reservation.price = +(reservation.duration * reservation.capsule.pricePerMinute).toFixed(2);
      await reservation.save();

      res.json({ reservation });
    } catch (err) {
      next(err);
    }
  }
);

// ─── POST /reservations/:id/complete ─── fin de sieste + feedback ────
router.post('/:id/complete',
  authRequired,
  async (req, res, next) => {
    try {
      const reservation = await Reservation.findOne({
        _id: req.params.id,
        user: req.user._id,
      });

      if (!reservation) return res.status(404).json({ error: 'Introuvable' });
      if (reservation.status === 'completed') {
        return res.json({ reservation }); // idempotent
      }

      const { actualDuration, feedback } = req.body;
      reservation.status = 'completed';
      reservation.actualDuration = actualDuration || reservation.duration;

      if (feedback) {
        reservation.feedback = {
          clarity: feedback.clarity ?? null,
          energy: feedback.energy ?? null,
          mood: feedback.mood ?? null,
          note: feedback.note || '',
        };
      }

      await reservation.save();

      // Update user stats
      const user = await User.findById(req.user._id);
      user.totalNaps += 1;
      user.totalMinutes += reservation.actualDuration;
      await user.save();

      res.json({ reservation });
    } catch (err) {
      next(err);
    }
  }
);

// ─── DELETE /reservations/:id ─── annuler ─────
router.delete('/:id', authRequired, async (req, res, next) => {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!reservation) return res.status(404).json({ error: 'Introuvable' });

    // Allow cancel up to 5min before
    const fiveMinBefore = new Date(reservation.startsAt.getTime() - 5 * 60 * 1000);
    if (new Date() > fiveMinBefore && reservation.status === 'scheduled') {
      return res.status(400).json({ error: 'Annulation impossible (moins de 5 minutes avant)' });
    }

    if (reservation.status === 'active') {
      return res.status(400).json({ error: 'Session en cours, impossible d\'annuler' });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.json({ message: 'Réservation annulée' });
  } catch (err) {
    next(err);
  }
});

// ─── GET /reservations/stats/me ─── stats utilisateur ─────
router.get('/stats/me', authRequired, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const reservations = await Reservation.find({
      user: userId,
      status: 'completed',
      createdAt: { $gte: monthAgo },
    }).lean();

    const totalMinutes = reservations.reduce((sum, r) => sum + (r.actualDuration || r.duration), 0);
    const avgEnergy = reservations.length
      ? Math.round(
          reservations
            .filter(r => r.feedback?.energy != null)
            .reduce((s, r) => s + r.feedback.energy, 0) /
          (reservations.filter(r => r.feedback?.energy != null).length || 1) * 10
        ) / 10
      : 0;

    res.json({
      napsThisMonth: reservations.length,
      totalMinutes,
      totalHours: Math.floor(totalMinutes / 60),
      remainingMinutes: totalMinutes % 60,
      avgDuration: reservations.length ? Math.round(totalMinutes / reservations.length) : 0,
      avgEnergy,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
