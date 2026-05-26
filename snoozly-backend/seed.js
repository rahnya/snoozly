require('dotenv').config();
const mongoose = require('mongoose');
const Capsule = require('./models/Capsule');

const CAPSULES = [
  {
    name: 'Zénith A3',
    code: 'Z-A3',
    location: { building: 'Campus principal', floor: '2e étage', wing: 'Aile B', walkingMinutes: 1 },
    features: ['isolation', 'lightAdjust', 'soundAmbient', 'climate'],
    capacity: 1,
    pricePerMinute: 0.1333,
    durations: [20, 30, 45],
    rating: 4.9,
    reviewCount: 247,
    description: "Notre modèle phare. Isolation acoustique maximale grâce à un cocon de matériaux naturels (liège, tissu acoustique). L'environnement parfait pour un repos profond en quelques minutes.",
  },
  {
    name: 'Aurore B1',
    code: 'A-B1',
    location: { building: 'Campus principal', floor: '1er étage', wing: 'Aile A', walkingMinutes: 2 },
    features: ['isolation', 'lightAdjust', 'soundAmbient'],
    capacity: 1,
    pricePerMinute: 0.1333,
    durations: [20, 30, 45],
    rating: 4.8,
    reviewCount: 156,
    description: 'Lumière du matin. Idéale pour les pauses du milieu de journée, avec une ambiance lumineuse douce qui imite le lever du soleil.',
  },
  {
    name: 'Sérène C2',
    code: 'S-C2',
    location: { building: 'Campus principal', floor: 'RdC', wing: 'Aile C', walkingMinutes: 3 },
    features: ['isolation', 'soundAmbient', 'aromatherapy'],
    capacity: 1,
    pricePerMinute: 0.1333,
    durations: [20, 30, 45, 60],
    rating: 4.7,
    reviewCount: 89,
    description: "Avec diffusion d'huiles essentielles (lavande, eucalyptus). Recommandée pour les pauses longues en début d'après-midi.",
  },
  {
    name: 'Brise A2',
    code: 'B-A2',
    location: { building: 'Campus principal', floor: '2e étage', wing: 'Aile A', walkingMinutes: 1 },
    features: ['isolation', 'lightAdjust', 'soundAmbient', 'climate'],
    capacity: 1,
    pricePerMinute: 0.1333,
    durations: [20, 30, 45],
    rating: 4.9,
    reviewCount: 312,
    description: "L'une des plus demandées. Climatisation précise (16-26°C), inserts en mousse à mémoire de forme. Le cocon ultime.",
  },
  {
    name: 'Étoile D1',
    code: 'E-D1',
    location: { building: 'Campus annexe', floor: '1er étage', wing: 'Aile D', walkingMinutes: 4 },
    features: ['isolation', 'lightAdjust', 'soundAmbient'],
    capacity: 1,
    pricePerMinute: 0.1333,
    durations: [20, 30],
    rating: 4.6,
    reviewCount: 67,
    description: 'Capsule récente, équipée de la dernière génération de matelas. Plafond étoilé.',
  },
  {
    name: 'Halcyon B3',
    code: 'H-B3',
    location: { building: 'Campus principal', floor: '3e étage', wing: 'Aile B', walkingMinutes: 2 },
    features: ['isolation', 'lightAdjust', 'soundAmbient', 'climate', 'aromatherapy'],
    capacity: 1,
    pricePerMinute: 0.15,
    durations: [20, 30, 45, 60],
    rating: 5.0,
    reviewCount: 421,
    description: 'Notre suite premium. Toutes les options activées. Recommandée pour les siestes longues (45-60 min).',
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('▸ MongoDB connecté');

    // Reset
    await Capsule.deleteMany({});
    console.log('▸ Capsules existantes supprimées');

    // Insert
    const created = await Capsule.insertMany(CAPSULES);
    console.log(`▸ ${created.length} capsules créées :`);
    created.forEach((c) => {
      console.log(`  · ${c.name} (${c.code}) — ${c.location.floor}`);
    });

    console.log('\n✓ Seed terminé');
    process.exit(0);
  } catch (err) {
    console.error('✗ Erreur seed:', err);
    process.exit(1);
  }
}

seed();
