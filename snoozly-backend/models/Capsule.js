const mongoose = require('mongoose');

const capsuleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  // Code unique : Z-A3, B-1, etc.
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
  },
  location: {
    building: { type: String, required: true },
    floor: { type: String, required: true },
    wing: { type: String, default: '' },
    walkingMinutes: { type: Number, default: 2 },
  },
  features: [{
    type: String,
    enum: ['isolation', 'lightAdjust', 'soundAmbient', 'climate', 'aromatherapy'],
  }],
  capacity: {
    type: Number,
    default: 1,
  },
  pricePerMinute: {
    type: Number,
    default: 0.1333, // ~4€/30min
  },
  durations: [{
    type: Number,
    enum: [20, 30, 45, 60],
  }],
  rating: {
    type: Number,
    default: 4.5,
    min: 0,
    max: 5,
  },
  reviewCount: {
    type: Number,
    default: 0,
  },
  description: {
    type: String,
    default: '',
  },
  // Statut runtime calculé via reservations actives
  active: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

capsuleSchema.index({ 'location.building': 1, 'location.floor': 1 });
capsuleSchema.index({ code: 1 });

module.exports = mongoose.model('Capsule', capsuleSchema);
