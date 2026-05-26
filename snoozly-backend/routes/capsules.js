const express = require('express');
const Capsule = require('../models/Capsule');
const Reservation = require('../models/Reservation');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// ─── GET /capsules ─── liste avec statut live ─────────
router.get('/', authRequired, async (req, res, next) => {
  try {
    const { floor, building } = req.query;
    const filter = { active: true };
    if (floor) filter['location.floor'] = floor;
    if (building) filter['location.building'] = building;

    const capsules = await Capsule.find(filter).lean();
    const now = new Date();

    // Get all active/scheduled reservations
    const activeRes = await Reservation.find({
      capsule: { $in: capsules.map(c => c._id) },
      status: { $in: ['scheduled', 'active'] },
      endsAt: { $gte: now },
    }).select('capsule startsAt endsAt status').lean();

    const result = capsules.map(c => {
      const reservations = activeRes.filter(r => String(r.capsule) === String(c._id));
      const currentRes = reservations.find(r => r.startsAt <= now && r.endsAt > now);

      let status = 'free';
      let nextFreeAt = null;

      if (currentRes) {
        status = 'busy';
        nextFreeAt = currentRes.endsAt;
      } else {
        // Check next reservation in <30 min
        const next = reservations.find(r => r.startsAt > now);
        if (next && (next.startsAt - now) < 30 * 60 * 1000) {
          status = 'soon';
          nextFreeAt = next.startsAt;
        }
      }

      return {
        ...c,
        status,
        nextFreeAt,
      };
    });

    res.json({ capsules: result });
  } catch (err) {
    next(err);
  }
});

// ─── GET /capsules/:id ─── détail capsule ─────────
router.get('/:id', authRequired, async (req, res, next) => {
  try {
    const capsule = await Capsule.findById(req.params.id).lean();
    if (!capsule) {
      return res.status(404).json({ error: 'Capsule introuvable' });
    }
    res.json({ capsule });
  } catch (err) {
    next(err);
  }
});

// ─── GET /capsules/:id/slots ─── créneaux disponibles ────────
router.get('/:id/slots', authRequired, async (req, res, next) => {
  try {
    const capsule = await Capsule.findById(req.params.id);
    if (!capsule) return res.status(404).json({ error: 'Capsule introuvable' });

    const date = req.query.date ? new Date(req.query.date) : new Date();
    const duration = parseInt(req.query.duration, 10) || 30;

    // Start of day in user's TZ — simplified to UTC
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const reservations = await Reservation.find({
      capsule: capsule._id,
      status: { $in: ['scheduled', 'active'] },
      startsAt: { $gte: dayStart, $lte: dayEnd },
    }).sort({ startsAt: 1 }).lean();

    // Generate slots every 30 minutes from 8am to 8pm
    const now = new Date();
    const slots = [];
    const slotStart = new Date(dayStart);
    slotStart.setHours(8, 0, 0, 0);
    const slotEnd = new Date(dayStart);
    slotEnd.setHours(20, 0, 0, 0);

    for (let t = slotStart; t < slotEnd; t = new Date(t.getTime() + 30 * 60 * 1000)) {
      const slotEndTime = new Date(t.getTime() + duration * 60 * 1000);

      // Skip if in past
      if (t < now) {
        slots.push({
          time: t.toISOString(),
          label: t.toTimeString().slice(0, 5),
          status: 'past',
        });
        continue;
      }

      // Check conflicts
      const conflict = reservations.find(r =>
        (new Date(r.startsAt) < slotEndTime && new Date(r.endsAt) > t)
      );

      slots.push({
        time: t.toISOString(),
        label: t.toTimeString().slice(0, 5),
        status: conflict ? 'busy' : 'free',
      });
    }

    res.json({ slots });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
