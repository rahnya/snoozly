const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  capsule: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Capsule',
    required: true,
    index: true,
  },
  startsAt: {
    type: Date,
    required: true,
    index: true,
  },
  duration: {
    type: Number,
    required: true,
    enum: [20, 30, 45, 60],
  },
  endsAt: {
    type: Date,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  ambiance: {
    type: String,
    enum: ['ocean', 'forest', 'rain', 'silence'],
    default: 'ocean',
  },
  light: {
    type: String,
    enum: ['sunset', 'twilight', 'night', 'off'],
    default: 'twilight',
  },
  accessCode: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['scheduled', 'active', 'completed', 'cancelled'],
    default: 'scheduled',
    index: true,
  },
  moodBefore: {
    type: String,
    enum: ['exhausted', 'tired', 'ok', null],
    default: null,
  },
  // Renseigné après sieste
  actualDuration: { type: Number, default: null },
  feedback: {
    clarity: { type: Number, min: 0, max: 10, default: null },
    energy: { type: Number, min: 0, max: 10, default: null },
    mood: { type: Number, min: 0, max: 10, default: null },
    note: { type: String, default: '' },
  },
}, {
  timestamps: true,
});

// Auto-compute endsAt
reservationSchema.pre('validate', function (next) {
  if (this.startsAt && this.duration) {
    this.endsAt = new Date(this.startsAt.getTime() + this.duration * 60 * 1000);
  }
  next();
});

// Generate access code on create
reservationSchema.pre('save', function (next) {
  if (!this.accessCode) {
    this.accessCode = String(Math.floor(1000 + Math.random() * 9000));
  }
  next();
});

reservationSchema.index({ capsule: 1, startsAt: 1, endsAt: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
