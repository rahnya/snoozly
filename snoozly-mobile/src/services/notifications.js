// ──────────────────────────────────────────────────────────────
// Snoozly · Service de notifications
// Wrapper autour d'expo-notifications avec fallback silencieux
// si le module n'est pas dispo (Expo Go SDK 53+ a retiré le push,
// mais les notifications locales restent OK)
// ──────────────────────────────────────────────────────────────
import { Platform } from 'react-native';

let Notifications;
try {
  // Chargé dynamiquement pour ne pas planter si pas installé
  Notifications = require('expo-notifications');
} catch (e) {
  console.warn('[Notif] expo-notifications non disponible, fallback silencieux');
  Notifications = null;
}

// Config globale (affichage en foreground)
if (Notifications) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList:   true,
      shouldPlaySound:  true,
      shouldSetBadge:   false,
    }),
  });
}

// ─── Demande de permissions ───
export async function ensureNotifPermissions() {
  if (!Notifications) return false;
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status === 'granted') return true;
    const { status: newStatus } = await Notifications.requestPermissionsAsync();
    return newStatus === 'granted';
  } catch {
    return false;
  }
}

// ─── Envoyer une notif instantanée (toast système) ───
export async function notifyNow({ title, body, data }) {
  if (!Notifications) return null;
  try {
    const allowed = await ensureNotifPermissions();
    if (!allowed) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title, body, data, sound: 'default' },
      trigger: null,
    });
  } catch (e) {
    console.warn('[Notif now]', e.message || e);
    return null;
  }
}

// ─── Programmer une notif à une date future ───
export async function scheduleAt({ title, body, data, date }) {
  if (!Notifications) return null;
  try {
    const allowed = await ensureNotifPermissions();
    if (!allowed) return null;
    const targetDate = date instanceof Date ? date : new Date(date);
    if (targetDate.getTime() <= Date.now()) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title, body, data, sound: 'default' },
      trigger: { type: 'date', date: targetDate },
    });
  } catch (e) {
    console.warn('[Notif schedule]', e.message || e);
    return null;
  }
}

// ─── Annuler une notif programmée par son identifier ───
export async function cancelScheduled(id) {
  if (!Notifications || !id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch (e) {
    console.warn('[Notif cancel]', e.message || e);
  }
}

// ────────────────────────────────────────────────────────
// Helpers métier Snoozly
// ────────────────────────────────────────────────────────

/**
 * Réservation confirmée → 2 notifs :
 *  1. Tout de suite : "Réservation confirmée"
 *  2. 10 min avant : "Ta capsule t'attend bientôt"
 *  3. À l'heure pile : "Ta capsule est prête"
 * @returns { ids: string[] } pour pouvoir annuler plus tard
 */
export async function notifyReservation({ capsuleName, startsAt, duration }) {
  const ids = [];
  const start = new Date(startsAt);

  // 1. Confirmation immédiate
  const id1 = await notifyNow({
    title: '✓ Réservation confirmée',
    body: `${capsuleName} · ${duration} min · ${formatTime(start)}`,
    data: { type: 'reservation-confirmed' },
  });
  if (id1) ids.push(id1);

  // 2. Rappel 10 min avant
  const reminder = new Date(start.getTime() - 10 * 60 * 1000);
  if (reminder.getTime() > Date.now()) {
    const id2 = await scheduleAt({
      title: '⏰ Dans 10 minutes',
      body: `${capsuleName} t'attend bientôt`,
      data: { type: 'reservation-reminder' },
      date: reminder,
    });
    if (id2) ids.push(id2);
  }

  // 3. Top départ
  if (start.getTime() > Date.now()) {
    const id3 = await scheduleAt({
      title: '🛏 Ta capsule est prête',
      body: `${capsuleName} · accède au QR pour entrer`,
      data: { type: 'reservation-ready' },
      date: start,
    });
    if (id3) ids.push(id3);
  }

  return { ids };
}

/** Réservation modifiée → toast info immédiat */
export async function notifyReservationUpdated({ capsuleName, change }) {
  return notifyNow({
    title: '✎ Réservation mise à jour',
    body: `${capsuleName} · ${change}`,
    data: { type: 'reservation-updated' },
  });
}

/** Réservation annulée */
export async function notifyReservationCancelled({ capsuleName }) {
  return notifyNow({
    title: 'Réservation annulée',
    body: `${capsuleName} n'est plus réservée`,
    data: { type: 'reservation-cancelled' },
  });
}

/** Prolongation acceptée pendant la session */
export async function notifyExtensionConfirmed({ minutes, totalPrice }) {
  return notifyNow({
    title: `+ ${minutes} min ajoutées`,
    body: `Facturé ${totalPrice.toFixed(2).replace('.', ',')} € sur ta carte`,
    data: { type: 'session-extended' },
  });
}

/** Helper : format heure hh:mm */
function formatTime(d) {
  return new Date(d).toTimeString().slice(0, 5);
}
