# Snoozly · Application mobile

Application mobile de réservation de capsules de repos.
Festival MMI 2026 · Catégorie Communication & UX.

**Stack** :
- **Frontend mobile** : React Native + Expo SDK 51 (iOS + Android)
- **Backend API** : Node.js + Express + MongoDB
- **Auth** : JWT + bcrypt
- **Design** : League Spartan / Manrope / Cormorant Garamond italic

---

## Architecture

```
snoozly/
├── snoozly-backend/     ← API Node.js + MongoDB
│   ├── models/          ← User, Capsule, Reservation
│   ├── routes/          ← /auth /capsules /reservations
│   ├── middleware/      ← auth JWT
│   ├── server.js        ← entrée Express
│   └── seed.js          ← peuplement initial
│
└── snoozly-mobile/      ← App mobile React Native
    ├── App.js           ← root
    ├── assets/fonts/    ← polices (à télécharger, voir plus bas)
    └── src/
        ├── api/         ← client axios + endpoints
        ├── components/  ← Mire, Button, Input, QRPattern…
        ├── context/     ← AuthContext (JWT + AsyncStorage)
        ├── navigation/  ← Auth / Onboarding / Main stacks
        ├── screens/
        │   ├── auth/        ← Welcome, SignIn, SignUp
        │   ├── onboarding/  ← profil + récap
        │   ├── main/        ← Home, Find, Naps, Profile…
        │   ├── reserve/     ← Reserve, Confirm, Access
        │   └── session/     ← Breath, Ambiance, Session, Wakeup, Exit
        └── theme/       ← colors, typography, spacing
```

---

## ✦ Démarrage rapide

### 1. Prérequis

- **Node.js** ≥ 18
- **MongoDB** : soit en local (`brew install mongodb-community` ou Docker), soit MongoDB Atlas (gratuit, https://cloud.mongodb.com)
- **Expo Go** sur ton téléphone (App Store / Play Store)

### 2. Backend

```bash
cd snoozly-backend
npm install

# Copie .env.example → .env et configure :
cp .env.example .env
# → ouvre .env et remplis MONGODB_URI + JWT_SECRET

# Peuple la BDD avec 6 capsules d'exemple
npm run seed

# Lance l'API en mode dev (avec auto-reload)
npm run dev
```

L'API tourne sur `http://localhost:4000`.
Test : `curl http://localhost:4000/api/health`

### 3. Polices (frontend)

Télécharge ces fichiers `.ttf` et place-les dans `snoozly-mobile/assets/fonts/` :

**League Spartan** (Google Fonts) :
- LeagueSpartan-Regular.ttf
- LeagueSpartan-Medium.ttf
- LeagueSpartan-SemiBold.ttf
- LeagueSpartan-Bold.ttf

**Manrope** (Google Fonts · remplace Glacial Indifference) :
- Manrope-Light.ttf
- Manrope-Regular.ttf
- Manrope-Medium.ttf
- Manrope-SemiBold.ttf
- Manrope-Bold.ttf

**Cormorant Garamond** (Google Fonts · remplace The Seasons pour l'italique éditorial) :
- CormorantGaramond-Regular.ttf
- CormorantGaramond-Italic.ttf
- CormorantGaramond-Medium.ttf
- CormorantGaramond-LightItalic.ttf

**Téléchargement express** :
```bash
cd snoozly-mobile/assets
mkdir -p fonts && cd fonts
# League Spartan
curl -L -o LeagueSpartan.zip "https://fonts.google.com/download?family=League%20Spartan"
unzip -j LeagueSpartan.zip "static/*.ttf"
# Manrope
curl -L -o Manrope.zip "https://fonts.google.com/download?family=Manrope"
unzip -j Manrope.zip "static/*.ttf"
# Cormorant Garamond
curl -L -o Cormorant.zip "https://fonts.google.com/download?family=Cormorant%20Garamond"
unzip -j Cormorant.zip "static/*.ttf"
rm *.zip
```

### 4. Mobile

```bash
cd snoozly-mobile
npm install

# IMPORTANT — Configure l'URL de l'API
# Ouvre src/api/client.js et change API_BASE_URL avec ton IP locale
# (pas localhost car le téléphone ne peut pas y accéder)

# Trouve ton IP :
ipconfig getifaddr en0          # macOS Wi-Fi
hostname -I | awk '{print $1}'   # Linux

# Puis dans src/api/client.js :
# const API_BASE_URL = 'http://192.168.1.42:4000/api'

# Lance Expo
npx expo start
```

Scanne le QR code avec l'app **Expo Go** → l'app se charge sur ton téléphone.

---

## ✦ Endpoints API

### Auth
- `POST /api/auth/signup` — { email, password, firstName }
- `POST /api/auth/signin` — { email, password }
- `GET  /api/auth/me`
- `PATCH /api/auth/onboarding` — { profile, preferences }
- `PATCH /api/auth/preferences`
- `POST /api/auth/skip-onboarding`

### Capsules
- `GET /api/capsules` — liste avec statut live (free/soon/busy)
- `GET /api/capsules/:id`
- `GET /api/capsules/:id/slots?date=&duration=` — créneaux dispo

### Reservations
- `POST /api/reservations` — { capsuleId, startsAt, duration }
- `GET /api/reservations?status=upcoming|past|all`
- `POST /api/reservations/:id/start`
- `POST /api/reservations/:id/extend` — { addMinutes }
- `POST /api/reservations/:id/complete` — { feedback }
- `DELETE /api/reservations/:id`
- `GET /api/reservations/stats/me`

Toutes les routes (sauf signup/signin) nécessitent `Authorization: Bearer <token>`.

---

## ✦ Design system

### Couleurs (extraites de la moodboard)
| Couleur     | Hex      | Usage              |
|-------------|----------|--------------------|
| Crème       | #F4EBD5  | Fond principal     |
| Navy        | #1F3E5C  | Texte, CTAs, capsule intérieur |
| Sage        | #A5BAA0  | Statut "libre"     |
| Cuivre      | #C18650  | Accents, moments émotionnels |
| Bleu pâle   | #7A9BB5  | Secondaire         |
| Brown       | #5A3520  | Accent rare        |
| Teal foncé  | #2A4F4A  | Variante capsule   |

### Typographie
- **League Spartan** → logo "Snoozly", initiales avatar, codes capsule
- **Manrope** → texte UI, labels, boutons (remplace Glacial Indifference)
- **Cormorant Garamond italique** → noms de capsules, questions, moments humains

### Signature
- **La Mire** : 3 cercles concentriques + point central. Mascotte/repère sur chaque écran clé.
- **Forme Snoozly** : `borderTopLeftRadius: 24, borderBottomRightRadius: 24` (drapé textile).
- **Ticket strip** : bandeau navy avec encoches latérales (effet billet).

### Pas d'emojis
Tous les pictos sont des SVG line icons via `@expo/vector-icons` (Feather). Cohérent, premium.

---

## ✦ Personas adressées (UNE seule app)

L'app sert les 3 profils sans interface séparée :
- **Sofia, 28 ans · ingénieure** — réserve à la volée, mood-driven.
- **Théo, 22 ans · étudiant** — découvre Snoozly, séances ponctuelles.
- **Camille, 41 ans · DRH** — routine quotidienne, capsule favorite.

L'onboarding (skippable) personnalise :
- **context** : étudiant / salarié / autre
- **frequency** : occasionnel / régulier / quotidien
- **derived profile** : `explorer` / `ritual` / `urgent`
- **preferredDuration** : 20 / 30 / 45 min
- **preferredAmbiance** : océan / forêt / pluie / silence

Tout est **modifiable** depuis Profil → Préférences.

---

## ✦ Flow utilisateur

```
Welcome → SignUp / SignIn
   ↓
Onboarding (4 étapes, skippable) → OnboardingDone
   ↓
Home (mood + capsule reco + à venir)
   ↓
[choisir une capsule] → CapsuleDetail → Reserve → Confirm
                                                     ↓
                                                  Access (QR)
                                                     ↓
                                            Breath → Ambiance → Session
                                                                   ↓
                                                             Wakeup (3 phases)
                                                                   ↓
                                                            Exit (feedback sliders)
                                                                   ↓
                                                                  Home
```

---

## ✦ Pour la démo Festival MMI

Le projet est prêt à être présenté dans la **vidéo 5 min + PPT** :
- Screenshots de chaque écran : disponibles via Expo en mode dev (capture native).
- L'API tourne en local, MongoDB seedée → tout est cliquable.
- L'identité visuelle "Snoozly" est reconnaissable : Mire + couleurs + typo + forme.

---

## ✦ Mise en production (post-festival)

1. **Backend** : déployer sur Railway / Fly.io / Render. MongoDB Atlas (cluster gratuit M0).
2. **Mobile** : `eas build` (Expo Application Services) → IPA/APK → soumission stores.
3. **Domaine** : api.snoozly.fr → backend.
4. **Notifications push** : Expo Notifications + Firebase Cloud Messaging.
5. **Paiements** : Stripe React Native SDK + webhook backend.

---

## Équipe

- **Rahnya Lanyeri** — CEO
- **Mathilde Mathieu** — CRO
- **Luis Miguel Meira Riveiro** — CFO

Snoozly · SAS · Toulon · www.snoozly.fr
