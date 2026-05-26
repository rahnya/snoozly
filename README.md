# Snoozly · v5.3 (Mai 2026)

App complète Snoozly — **backend Express + MongoDB** + **app mobile Expo / React Native**.

## Arborescence

```
snoozly-5/
├── snoozly-backend/      Node.js · Express · MongoDB · JWT
├── snoozly-mobile/       Expo · React Native · React Navigation
├── snoo-mascot.svg       Mascotte vectorielle (capuche relevée)
└── README.md
```

## Changements v5.3 (retours sur snoozly-app-v4.html)

### 😴 Accueil — mood selon v4
- **3 moods** au lieu de 4 : Épuisé·e / Fatigué·e / En forme (icônes frown/meh/smile)
- Grille **3 colonnes horizontales** (square-ish 0.95 aspect)
- Double-tap UX préservé
- Badge confirmé cuivre avec border crème

### 🫁 Session — épurée
- **Mascotte retirée** comme demandé
- **Mire respiration retirée** comme demandé
- Background HTML radial gradient préservé
- Bouton "**TERMINER**" (renommé depuis "JE QUITTE")
- **Confirmation native** au clic : « Terminer ta sieste ? Tu n'as pas fini, est-ce volontaire ? » → Oui / Non

### 🚪 Exit — info nettoyage
- Bloc vert : « Capsule libérée. Elle entre en cycle de nettoyage dans **2 min** »
- Nouvel encart d'avertissement cuivre : « **Tu n'as rien oublié ?** Un agent passera dans quelques minutes pour le nettoyage : impossible de rester discrètement à l'intérieur. »

### 🗺 Réserver — filtres visibles
- Fix bug d'affichage : fond blanc, border cuivre lisible, padding +, hauteur min 38px, texte noir contrasté
- Plus de soucis responsive sur écrans serrés

### 🛏 Mes siestes — Passées allégées
- **Suppression du badge dayTag** sur l'onglet Passées (redondant avec date+heure)
- Sur Passées : 1 seule chip (ambiance) — l'énergie est déjà à droite via les étoiles
- Sur À venir : 2 chips (ambiance + "À venir")
- Carte beaucoup plus aérée

### 🔔 Notifications système — nouveau service
**Fichier** : `src/services/notifications.js` (wrapper expo-notifications)

3 notifs auto à la confirmation de réservation :
1. **Immédiate** : « ✓ Réservation confirmée · Zénith A3 · 30 min · 14:30 »
2. **10 min avant** : « ⏰ Dans 10 minutes · Zénith A3 t'attend bientôt »
3. **Au top départ** : « 🛏 Ta capsule est prête · accède au QR pour entrer »

Pendant la session :
- Prolongation confirmée : « + 15 min ajoutées · Facturé 1,33 € sur ta carte »

Helpers exposés : `notifyReservation`, `notifyReservationUpdated`, `notifyReservationCancelled`, `notifyExtensionConfirmed`, plus `notifyNow` / `scheduleAt` / `cancelScheduled` génériques.

Le service charge **expo-notifications dynamiquement** : si pas dispo (Expo Go SDK 53+ sans dev build), les appels ne crashent pas, ils retournent simplement `null`.

### 🧹 Nettoyage divers
- Plus de mentions « Mathilde Mathieu » dans la user card par défaut → « Toi »
- Plus de mentions « Lanyeri · Mathieu · Meira Ribeiro » dans l'About → « Snoozly · v1.0 · Mai 2026 »

## Démarrage

### Backend
```bash
cd snoozly-backend
npm install
cp .env.example .env   # configure MONGODB_URI + JWT_SECRET
npm run seed
npm run dev            # http://localhost:4000
```

### Mobile (Expo)
```bash
cd snoozly-mobile
npm install
npm start              # ou : expo start
```

**Notifications** : dans Expo Go SDK 53+, les notifications push sont retirées mais **les notifications locales fonctionnent**. Pour le test complet, utilise un dev build :
```bash
npx expo install expo-notifications
npx expo prebuild
npx expo run:ios   # ou run:android
```

Mode démo activé par défaut (`src/api/client.js` : `DEMO_MODE = true`) — fonctionne offline avec AsyncStorage.
