// ════════════════════════════════════════════════════════════
// MOCK API — Simule le backend en local
// Permet de tester toute l'app sans installer MongoDB.
// Stocke les données dans AsyncStorage.
// ════════════════════════════════════════════════════════════
import AsyncStorage from '@react-native-async-storage/async-storage';

export const MOCK_ENABLED = true;

// ─── Données par défaut ───
const DEFAULT_CAPSULES = [
  {
    _id: 'cap_zenith',
    name: 'Zénith A3',
    code: 'Z-A3',
    location: { building: 'Campus principal', floor: '2e étage', wing: 'Aile B', walkingMinutes: 1 },
    features: ['isolation', 'lightAdjust', 'soundAmbient', 'climate'],
    pricePerMinute: 0.1333,
    durations: [20, 30, 45],
    rating: 4.9,
    reviewCount: 247,
    description: 'Notre modèle phare. Isolation acoustique maximale, cocon de matériaux naturels (liège, tissu acoustique).',
  },
  {
    _id: 'cap_aurore',
    name: 'Aurore B1',
    code: 'A-B1',
    location: { building: 'Campus principal', floor: '1er étage', wing: 'Aile A', walkingMinutes: 2 },
    features: ['isolation', 'lightAdjust', 'soundAmbient'],
    pricePerMinute: 0.1333,
    durations: [20, 30, 45],
    rating: 4.8,
    reviewCount: 156,
    description: 'Lumière du matin. Idéale pour les pauses du milieu de journée.',
  },
  {
    _id: 'cap_serene',
    name: 'Sérène C2',
    code: 'S-C2',
    location: { building: 'Campus principal', floor: 'RdC', wing: 'Aile C', walkingMinutes: 3 },
    features: ['isolation', 'soundAmbient', 'aromatherapy'],
    pricePerMinute: 0.1333,
    durations: [20, 30, 45, 60],
    rating: 4.7,
    reviewCount: 89,
    description: "Avec diffusion d'huiles essentielles. Recommandée pour les pauses longues.",
  },
  {
    _id: 'cap_brise',
    name: 'Brise A2',
    code: 'B-A2',
    location: { building: 'Campus principal', floor: '2e étage', wing: 'Aile A', walkingMinutes: 1 },
    features: ['isolation', 'lightAdjust', 'soundAmbient', 'climate'],
    pricePerMinute: 0.1333,
    durations: [20, 30, 45],
    rating: 4.9,
    reviewCount: 312,
    description: 'Climatisation précise, mousse à mémoire de forme. Le cocon ultime.',
  },
  {
    _id: 'cap_etoile',
    name: 'Étoile D1',
    code: 'E-D1',
    location: { building: 'Campus annexe', floor: '1er étage', wing: 'Aile D', walkingMinutes: 4 },
    features: ['isolation', 'lightAdjust', 'soundAmbient'],
    pricePerMinute: 0.1333,
    durations: [20, 30],
    rating: 4.6,
    reviewCount: 67,
    description: 'Capsule récente, dernière génération de matelas. Plafond étoilé.',
  },
  {
    _id: 'cap_halcyon',
    name: 'Halcyon B3',
    code: 'H-B3',
    location: { building: 'Campus principal', floor: '3e étage', wing: 'Aile B', walkingMinutes: 2 },
    features: ['isolation', 'lightAdjust', 'soundAmbient', 'climate', 'aromatherapy'],
    pricePerMinute: 0.15,
    durations: [20, 30, 45, 60],
    rating: 5.0,
    reviewCount: 421,
    description: 'Notre suite premium. Toutes les options activées.',
  },
];

const STATUS_POOL = ['free', 'free', 'free', 'soon', 'busy', 'free'];

// ─── Helpers ───
const sleep = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const makeId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const makeCode = () => String(Math.floor(1000 + Math.random() * 9000));

const fakeToken = (userId) => `mock_token_${userId}_${Date.now()}`;

// ─── Storage helpers ───
const STORAGE_USERS = '@snoozly_mock_users';
const STORAGE_CURRENT = '@snoozly_user';
const STORAGE_RESERVATIONS = '@snoozly_mock_reservations';

async function getUsers() {
  const raw = await AsyncStorage.getItem(STORAGE_USERS);
  return raw ? JSON.parse(raw) : [];
}

async function setUsers(users) {
  await AsyncStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

async function getCurrentUser() {
  const raw = await AsyncStorage.getItem(STORAGE_CURRENT);
  return raw ? JSON.parse(raw) : null;
}

async function setCurrentUser(user) {
  await AsyncStorage.setItem(STORAGE_CURRENT, JSON.stringify(user));
}

async function getReservations() {
  const raw = await AsyncStorage.getItem(STORAGE_RESERVATIONS);
  return raw ? JSON.parse(raw) : [];
}

async function setReservations(list) {
  await AsyncStorage.setItem(STORAGE_RESERVATIONS, JSON.stringify(list));
}

function computeProfile(frequency) {
  if (frequency === 'daily') return 'ritual';
  if (frequency === 'occasional') return 'explorer';
  return 'urgent';
}

function defaultUser(overrides = {}) {
  return {
    _id: makeId('user'),
    email: '',
    firstName: '',
    lastName: '',
    profile: { context: 'employee', frequency: 'regular', derived: 'urgent' },
    preferences: {
      preferredDuration: 30,
      preferredAmbiance: 'ocean',
      preferredLight: 'twilight',
      notifications: true,
      breathSync: true,
      progressiveWake: true,
    },
    routine: { capsuleId: null, duration: 30, ambiance: 'ocean', light: 'twilight', timesUsed: 0 },
    onboardingDone: false,
    totalNaps: 0,
    totalMinutes: 0,
    ...overrides,
  };
}

// ════════════════════════════════════════════════════════════
// AUTH MOCK
// ════════════════════════════════════════════════════════════
const auth = {
  async signup({ email, password, firstName, lastName }) {
    await sleep();
    const users = await getUsers();
    if (users.find((u) => u.email === email)) {
      const err = new Error('Cet email est déjà utilisé');
      err.response = { data: { error: 'Cet email est déjà utilisé' } };
      throw err;
    }
    const user = defaultUser({ email, firstName, lastName: lastName || '' });
    users.push({ ...user, _password: password });
    await setUsers(users);
    const token = fakeToken(user._id);
    await AsyncStorage.setItem('@snoozly_token', token);
    await setCurrentUser(user);
    return { data: { user, token } };
  },

  async signin({ email, password }) {
    await sleep();
    const users = await getUsers();
    const found = users.find((u) => u.email === email && u._password === password);
    if (!found) {
      const err = new Error('Email ou mot de passe invalide');
      err.response = { data: { error: 'Email ou mot de passe invalide' } };
      throw err;
    }
    const { _password, ...user } = found;
    const token = fakeToken(user._id);
    await AsyncStorage.setItem('@snoozly_token', token);
    await setCurrentUser(user);
    return { data: { user, token } };
  },

  async me() {
    const user = await getCurrentUser();
    if (!user) {
      const err = new Error('Non authentifié');
      err.response = { status: 401, data: { error: 'Non authentifié' } };
      throw err;
    }
    return { data: { user } };
  },

  async updateOnboarding({ profile, preferences }) {
    await sleep();
    const user = await getCurrentUser();
    if (profile) user.profile = { ...user.profile, ...profile };
    if (preferences) user.preferences = { ...user.preferences, ...preferences };
    user.profile.derived = computeProfile(user.profile.frequency);
    user.onboardingDone = true;
    await setCurrentUser(user);
    // sync dans la liste users
    const users = await getUsers();
    const idx = users.findIndex((u) => u._id === user._id);
    if (idx > -1) { users[idx] = { ...users[idx], ...user }; await setUsers(users); }
    return { data: { user } };
  },

  async updatePreferences({ firstName, lastName, profile, preferences }) {
    await sleep();
    const user = await getCurrentUser();
    if (firstName) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (profile) {
      user.profile = { ...user.profile, ...profile };
      user.profile.derived = computeProfile(user.profile.frequency);
    }
    if (preferences) user.preferences = { ...user.preferences, ...preferences };
    await setCurrentUser(user);
    const users = await getUsers();
    const idx = users.findIndex((u) => u._id === user._id);
    if (idx > -1) { users[idx] = { ...users[idx], ...user }; await setUsers(users); }
    return { data: { user } };
  },

  async skipOnboarding() {
    await sleep();
    const user = await getCurrentUser();
    user.onboardingDone = true;
    await setCurrentUser(user);
    const users = await getUsers();
    const idx = users.findIndex((u) => u._id === user._id);
    if (idx > -1) { users[idx] = { ...users[idx], ...user }; await setUsers(users); }
    return { data: { user } };
  },
};

// ════════════════════════════════════════════════════════════
// CAPSULES MOCK
// ════════════════════════════════════════════════════════════
const capsules = {
  async list(params = {}) {
    await sleep(150);
    let list = DEFAULT_CAPSULES.map((c, i) => ({
      ...c,
      status: STATUS_POOL[i % STATUS_POOL.length],
      nextFreeAt: STATUS_POOL[i % STATUS_POOL.length] === 'soon'
        ? new Date(Date.now() + 15 * 60 * 1000).toISOString()
        : null,
    }));
    if (params?.floor) {
      list = list.filter((c) => c.location.floor === params.floor);
    }
    return { data: { capsules: list } };
  },

  async get(id) {
    await sleep(120);
    const c = DEFAULT_CAPSULES.find((x) => x._id === id) || DEFAULT_CAPSULES[0];
    return { data: { capsule: { ...c, status: 'free' } } };
  },

  async slots(id, opts = {}) {
    await sleep(150);
    const duration = opts?.duration || 30;
    const date = opts?.date ? new Date(opts.date) : new Date();
    const slots = [];
    const now = new Date();

    const dayStart = new Date(date);
    dayStart.setHours(8, 0, 0, 0);

    for (let i = 0; i < 24; i++) {
      const t = new Date(dayStart.getTime() + i * 30 * 60 * 1000);
      if (t.getHours() >= 20) break;
      const isPast = t < now;
      // 1 sur 5 simulé occupé
      const isBusy = !isPast && (i % 5 === 2);
      slots.push({
        time: t.toISOString(),
        label: t.toTimeString().slice(0, 5),
        status: isPast ? 'past' : isBusy ? 'busy' : 'free',
      });
    }
    return { data: { slots } };
  },
};

// ════════════════════════════════════════════════════════════
// RESERVATIONS MOCK
// ════════════════════════════════════════════════════════════
const reservations = {
  async create({ capsuleId, startsAt, duration, ambiance, light, moodBefore }) {
    await sleep();
    const user = await getCurrentUser();
    const capsule = DEFAULT_CAPSULES.find((c) => c._id === capsuleId) || DEFAULT_CAPSULES[0];
    const list = await getReservations();

    const start = new Date(startsAt);
    const end = new Date(start.getTime() + duration * 60 * 1000);

    const res = {
      _id: makeId('res'),
      user: user._id,
      capsule: { ...capsule },
      startsAt: start.toISOString(),
      endsAt: end.toISOString(),
      duration,
      price: +(duration * capsule.pricePerMinute).toFixed(2),
      ambiance: ambiance || user.preferences.preferredAmbiance,
      light: light || user.preferences.preferredLight,
      accessCode: makeCode(),
      status: 'scheduled',
      moodBefore: moodBefore || null,
      feedback: {},
      createdAt: new Date().toISOString(),
    };
    list.unshift(res);
    await setReservations(list);
    return { data: { reservation: res } };
  },

  async list(opts = {}) {
    await sleep(150);
    const user = await getCurrentUser();
    let list = await getReservations();
    list = list.filter((r) => r.user === user?._id);
    const status = opts?.status;
    const now = new Date();
    if (status === 'upcoming') {
      list = list.filter((r) =>
        (r.status === 'scheduled' || r.status === 'active') && new Date(r.endsAt) >= now
      );
    } else if (status === 'past') {
      list = list.filter((r) => r.status === 'completed');
    }
    return { data: { reservations: list } };
  },

  async get(id) {
    await sleep(100);
    const list = await getReservations();
    const r = list.find((x) => x._id === id);
    if (!r) {
      const err = new Error('Introuvable');
      err.response = { status: 404, data: { error: 'Introuvable' } };
      throw err;
    }
    return { data: { reservation: r } };
  },

  async start(id) {
    await sleep();
    const list = await getReservations();
    const idx = list.findIndex((x) => x._id === id);
    if (idx > -1) {
      list[idx].status = 'active';
      await setReservations(list);
      return { data: { reservation: list[idx] } };
    }
    throw new Error('Introuvable');
  },

  async extend(id, { addMinutes }) {
    await sleep();
    const list = await getReservations();
    const idx = list.findIndex((x) => x._id === id);
    if (idx > -1) {
      list[idx].duration += addMinutes;
      list[idx].endsAt = new Date(new Date(list[idx].endsAt).getTime() + addMinutes * 60 * 1000).toISOString();
      list[idx].price = +(list[idx].duration * list[idx].capsule.pricePerMinute).toFixed(2);
      await setReservations(list);
      return { data: { reservation: list[idx] } };
    }
    throw new Error('Introuvable');
  },

  async complete(id, { feedback, actualDuration } = {}) {
    await sleep();
    const list = await getReservations();
    const idx = list.findIndex((x) => x._id === id);
    if (idx > -1) {
      list[idx].status = 'completed';
      list[idx].actualDuration = actualDuration || list[idx].duration;
      list[idx].feedback = feedback || {};
      await setReservations(list);

      // Update user stats
      const user = await getCurrentUser();
      if (user) {
        user.totalNaps = (user.totalNaps || 0) + 1;
        user.totalMinutes = (user.totalMinutes || 0) + (list[idx].actualDuration || list[idx].duration);
        await setCurrentUser(user);
      }
      return { data: { reservation: list[idx] } };
    }
    throw new Error('Introuvable');
  },

  async cancel(id) {
    await sleep();
    const list = await getReservations();
    const idx = list.findIndex((x) => x._id === id);
    if (idx > -1) {
      list[idx].status = 'cancelled';
      await setReservations(list);
    }
    return { data: { message: 'Annulée' } };
  },

  async stats() {
    await sleep(100);
    const user = await getCurrentUser();
    const list = (await getReservations()).filter((r) => r.user === user?._id && r.status === 'completed');
    const totalMinutes = list.reduce((sum, r) => sum + (r.actualDuration || r.duration), 0);
    const withEnergy = list.filter((r) => r.feedback?.energy != null);
    const avgEnergy = withEnergy.length
      ? +(withEnergy.reduce((s, r) => s + r.feedback.energy, 0) / withEnergy.length).toFixed(1)
      : 0;
    return {
      data: {
        napsThisMonth: list.length,
        totalMinutes,
        totalHours: Math.floor(totalMinutes / 60),
        remainingMinutes: totalMinutes % 60,
        avgDuration: list.length ? Math.round(totalMinutes / list.length) : 0,
        avgEnergy,
      },
    };
  },
};

export const mockApi = { auth, capsules, reservations };
