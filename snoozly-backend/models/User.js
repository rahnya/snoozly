const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email requis'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email invalide'],
  },
  password: {
    type: String,
    required: [true, 'Mot de passe requis'],
    minlength: [8, 'Minimum 8 caractères'],
    select: false,
  },
  firstName: {
    type: String,
    required: [true, 'Prénom requis'],
    trim: true,
    maxlength: 50,
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: 50,
    default: '',
  },

  // ─── Profil défini à l'onboarding (modifiable) ───
  profile: {
    context: {
      type: String,
      enum: ['student', 'employee', 'other'],
      default: 'employee',
    },
    frequency: {
      type: String,
      enum: ['occasional', 'regular', 'daily'],
      default: 'regular',
    },
    // Profil dérivé : 'explorer' | 'rituel' | 'urgence'
    derived: {
      type: String,
      enum: ['explorer', 'ritual', 'urgent'],
      default: 'explorer',
    },
  },

  // ─── Préférences UX ───
  preferences: {
    preferredDuration: {
      type: Number,
      enum: [20, 30, 45],
      default: 30,
    },
    preferredAmbiance: {
      type: String,
      enum: ['ocean', 'forest', 'rain', 'silence'],
      default: 'ocean',
    },
    preferredLight: {
      type: String,
      enum: ['sunset', 'twilight', 'night', 'off'],
      default: 'twilight',
    },
    notifications: {
      type: Boolean,
      default: true,
    },
    breathSync: {
      type: Boolean,
      default: true,
    },
    progressiveWake: {
      type: Boolean,
      default: true,
    },
  },

  // ─── Routine sauvegardée (Camille feature) ───
  routine: {
    capsuleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Capsule', default: null },
    duration: { type: Number, default: 30 },
    ambiance: { type: String, default: 'ocean' },
    light: { type: String, default: 'twilight' },
    timesUsed: { type: Number, default: 0 },
  },

  onboardingDone: {
    type: Boolean,
    default: false,
  },

  // ─── Stats ───
  totalNaps: { type: Number, default: 0 },
  totalMinutes: { type: Number, default: 0 },

  createdAt: { type: Date, default: Date.now },
  lastSeen: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Public JSON (sans password)
userSchema.methods.toPublic = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

// Compute derived profile from context + frequency
userSchema.methods.computeDerivedProfile = function () {
  const { frequency } = this.profile;
  if (frequency === 'daily') this.profile.derived = 'ritual';
  else if (frequency === 'occasional') this.profile.derived = 'explorer';
  else this.profile.derived = 'urgent';
};

module.exports = mongoose.model('User', userSchema);
