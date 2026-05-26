import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, StatusBar, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Button from '../../components/Button';
import Toast from '../../components/Toast';
import { colors, type, spacing, snoozlyShape, radius } from '../../theme';

// ─── PaymentScreen ───
// Mes moyens de paiement + flow "ajouter une carte" (formulaire complet, pas une popup)
// route.params?.mode = 'list' (défaut) | 'add'
export default function PaymentScreen({ navigation, route }) {
  const [mode, setMode] = useState(route?.params?.mode || 'list');
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  // ─── Cartes (mock localement) ───
  const [cards, setCards] = useState([
    { id: 'c1', brand: 'Visa', last4: '4271', exp: '09/27', isDefault: true },
  ]);

  // ─── Formulaire add card ───
  const [holder, setHolder] = useState('');
  const [number, setNumber] = useState('');
  const [exp, setExp] = useState('');
  const [cvv, setCvv] = useState('');

  const formatNumber = (v) => v.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
  const formatExp = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    if (d.length <= 2) return d;
    return `${d.slice(0, 2)}/${d.slice(2)}`;
  };

  const brandFromNumber = (n) => {
    const c = n.replace(/\s/g, '');
    if (c.startsWith('4')) return 'Visa';
    if (/^5[1-5]/.test(c) || /^2[2-7]/.test(c)) return 'Mastercard';
    if (/^3[47]/.test(c)) return 'Amex';
    return 'Carte';
  };

  const onSave = () => {
    const clean = number.replace(/\s/g, '');
    if (clean.length < 12) {
      setToast({ visible: true, message: 'Numéro de carte invalide', type: 'error' });
      return;
    }
    if (!exp.includes('/') || exp.length !== 5) {
      setToast({ visible: true, message: 'Date d\'expiration invalide', type: 'error' });
      return;
    }
    if (cvv.length < 3) {
      setToast({ visible: true, message: 'CVV invalide', type: 'error' });
      return;
    }
    if (!holder.trim()) {
      setToast({ visible: true, message: 'Nom du porteur requis', type: 'error' });
      return;
    }
    const newCard = {
      id: `c${Date.now()}`,
      brand: brandFromNumber(number),
      last4: clean.slice(-4),
      exp,
      isDefault: cards.length === 0,
    };
    setCards([...cards, newCard]);
    setHolder(''); setNumber(''); setExp(''); setCvv('');
    setToast({ visible: true, message: 'Carte ajoutée. Sauvegardée pour tes prochaines siestes.', type: 'success' });
    setTimeout(() => setMode('list'), 800);
  };

  const removeCard = (id) => {
    Alert.alert('Retirer cette carte ?', 'Tu pourras la rajouter à tout moment.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Retirer', style: 'destructive', onPress: () => {
          setCards(cards.filter((c) => c.id !== id));
          setToast({ visible: true, message: 'Carte retirée.', type: 'success' });
        },
      },
    ]);
  };

  const setDefault = (id) => {
    setCards(cards.map((c) => ({ ...c, isDefault: c.id === id })));
    setToast({ visible: true, message: 'Carte par défaut mise à jour.', type: 'success' });
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={() => setToast((t) => ({ ...t, visible: false }))}
      />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => (mode === 'add' ? setMode('list') : navigation.goBack())}
            style={styles.back}
          >
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
          <Text style={styles.topTitle}>
            {mode === 'add' ? 'Ajouter une carte' : 'Moyens de paiement'}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* ═══════════ LIST ═══════════ */}
          {mode === 'list' && (
            <>
              <Text style={styles.intro}>
                Snoozly retient ta carte pour que tu n'aies plus à la ressaisir — surtout après une sieste 🙂
              </Text>

              <Text style={styles.label}>━ Mes cartes</Text>

              {cards.length === 0 ? (
                <View style={[styles.empty, snoozlyShape(14)]}>
                  <Feather name="credit-card" size={24} color={colors.inkFaint} />
                  <Text style={styles.emptyText}>Aucune carte enregistrée.</Text>
                </View>
              ) : (
                cards.map((c) => (
                  <View key={c.id} style={[styles.card, snoozlyShape(18)]}>
                    <View style={styles.cardChip} />
                    <View style={styles.cardInner}>
                      <Text style={styles.cardBrand}>{c.brand.toUpperCase()}</Text>
                      <Text style={styles.cardNum}>•••• •••• •••• {c.last4}</Text>
                      <View style={styles.cardRow}>
                        <View>
                          <Text style={styles.cardL}>EXP</Text>
                          <Text style={styles.cardV}>{c.exp}</Text>
                        </View>
                        {c.isDefault && (
                          <View style={styles.defaultBadge}>
                            <Feather name="check" size={10} color={colors.cream} />
                            <Text style={styles.defaultText}>PAR DÉFAUT</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <View style={styles.cardActions}>
                      {!c.isDefault && (
                        <Pressable onPress={() => setDefault(c.id)} style={styles.cardAct}>
                          <Text style={styles.cardActText}>Mettre par défaut</Text>
                        </Pressable>
                      )}
                      <Pressable onPress={() => removeCard(c.id)} style={styles.cardAct}>
                        <Text style={[styles.cardActText, { color: colors.error }]}>Retirer</Text>
                      </Pressable>
                    </View>
                  </View>
                ))
              )}

              <Pressable
                style={[styles.addBtn, snoozlyShape(14)]}
                onPress={() => setMode('add')}
              >
                <View style={styles.addIc}>
                  <Feather name="plus" size={18} color={colors.copper} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addTitle}>Ajouter une carte</Text>
                  <Text style={styles.addSub}>VISA · MASTERCARD · AMEX</Text>
                </View>
                <Feather name="chevron-right" size={18} color={colors.inkFaint} />
              </Pressable>

              <View style={styles.legalBox}>
                <Feather name="shield" size={14} color={colors.sageDeep} />
                <Text style={styles.legalText}>
                  Tes infos bancaires sont chiffrées et hébergées chez Stripe, jamais sur nos serveurs.
                </Text>
              </View>
            </>
          )}

          {/* ═══════════ ADD CARD FORM ═══════════ */}
          {mode === 'add' && (
            <>
              <Text style={styles.intro}>
                Saisis les infos de ta carte. On la sauvegarde pour t'éviter de la ressaisir à chaque sieste.
              </Text>

              {/* Preview card */}
              <View style={[styles.previewCard, snoozlyShape(18)]}>
                <View style={styles.cardChip} />
                <Text style={styles.cardBrand}>
                  {number ? brandFromNumber(number).toUpperCase() : 'CARTE'}
                </Text>
                <Text style={styles.cardNum}>
                  {number || '•••• •••• •••• ••••'}
                </Text>
                <View style={styles.cardRow}>
                  <View>
                    <Text style={styles.cardL}>PORTEUR</Text>
                    <Text style={styles.cardV}>{holder || 'NOM PRÉNOM'}</Text>
                  </View>
                  <View>
                    <Text style={styles.cardL}>EXP</Text>
                    <Text style={styles.cardV}>{exp || 'MM/AA'}</Text>
                  </View>
                </View>
              </View>

              <Text style={styles.label}>━ Numéro de carte</Text>
              <View style={[styles.input, snoozlyShape(14)]}>
                <Feather name="credit-card" size={16} color={colors.inkMuted} />
                <TextInput
                  style={styles.inputField}
                  placeholder="4242 4242 4242 4242"
                  placeholderTextColor={colors.inkFaint}
                  value={number}
                  onChangeText={(v) => setNumber(formatNumber(v))}
                  keyboardType="number-pad"
                  maxLength={19}
                />
              </View>

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>━ Expiration</Text>
                  <View style={[styles.input, snoozlyShape(14)]}>
                    <Feather name="calendar" size={16} color={colors.inkMuted} />
                    <TextInput
                      style={styles.inputField}
                      placeholder="MM/AA"
                      placeholderTextColor={colors.inkFaint}
                      value={exp}
                      onChangeText={(v) => setExp(formatExp(v))}
                      keyboardType="number-pad"
                      maxLength={5}
                    />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>━ CVV</Text>
                  <View style={[styles.input, snoozlyShape(14)]}>
                    <Feather name="lock" size={16} color={colors.inkMuted} />
                    <TextInput
                      style={styles.inputField}
                      placeholder="•••"
                      placeholderTextColor={colors.inkFaint}
                      value={cvv}
                      onChangeText={(v) => setCvv(v.replace(/\D/g, '').slice(0, 4))}
                      keyboardType="number-pad"
                      secureTextEntry
                      maxLength={4}
                    />
                  </View>
                </View>
              </View>

              <Text style={styles.label}>━ Nom du porteur</Text>
              <View style={[styles.input, snoozlyShape(14)]}>
                <Feather name="user" size={16} color={colors.inkMuted} />
                <TextInput
                  style={styles.inputField}
                  placeholder="Comme inscrit sur la carte"
                  placeholderTextColor={colors.inkFaint}
                  value={holder}
                  onChangeText={setHolder}
                  autoCapitalize="characters"
                />
              </View>

              <View style={styles.legalBox}>
                <Feather name="shield" size={14} color={colors.sageDeep} />
                <Text style={styles.legalText}>
                  Carte chiffrée et stockée chez Stripe (PCI-DSS niveau 1). Snoozly ne voit jamais le numéro complet.
                </Text>
              </View>
            </>
          )}
        </ScrollView>

        {mode === 'add' && (
          <View style={styles.bottom}>
            <Button label="Enregistrer la carte" variant="copper" onPress={onSave} />
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md,
  },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  topTitle: { flex: 1, textAlign: 'center', ...type.titleL, color: colors.ink },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },

  intro: { ...type.body, color: colors.inkMuted, marginBottom: spacing.md, lineHeight: 21 },
  label: { ...type.labelS, color: colors.inkFaint, marginTop: spacing.md, marginBottom: 10 },
  row2: { flexDirection: 'row', gap: 10 },

  card: {
    backgroundColor: colors.navy,
    padding: 18,
    marginBottom: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  previewCard: {
    backgroundColor: colors.navy,
    padding: 22,
    marginBottom: spacing.md,
    minHeight: 170,
    justifyContent: 'space-between',
  },
  cardChip: {
    width: 36, height: 26,
    borderRadius: 4,
    backgroundColor: colors.copper,
    marginBottom: 14,
  },
  cardInner: {},
  cardBrand: { ...type.labelXS, color: colors.copperPale, marginBottom: 6 },
  cardNum: {
    fontFamily: 'Manrope-SemiBold',
    fontSize: 17, letterSpacing: 2,
    color: colors.cream,
    marginBottom: 14,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardL: { ...type.labelXS, color: 'rgba(240,237,231,0.45)', fontSize: 9 },
  cardV: { ...type.bodyM, color: colors.cream, fontFamily: 'Manrope-SemiBold' },
  defaultBadge: {
    backgroundColor: colors.copper,
    paddingHorizontal: 8, paddingVertical: 4,
    borderRadius: 4,
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  defaultText: { ...type.labelXS, color: colors.cream, fontSize: 8 },

  cardActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(240,237,231,0.1)',
  },
  cardAct: { paddingVertical: 4, paddingHorizontal: 8 },
  cardActText: {
    ...type.labelXS, color: colors.copperPale,
    fontFamily: 'Manrope-SemiBold', fontSize: 10,
  },

  addBtn: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.copper,
    borderStyle: 'dashed',
    padding: 14, paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 6,
  },
  addIc: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(175,118,71,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  addTitle: { ...type.bodyM, color: colors.copper, fontFamily: 'Manrope-Bold' },
  addSub: { ...type.labelXS, color: colors.inkMuted, marginTop: 2 },

  input: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.creamDeep,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputField: {
    flex: 1,
    fontFamily: 'Manrope-Medium',
    fontSize: 14,
    color: colors.ink,
    padding: 0,
  },

  legalBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(152,174,149,0.12)',
    padding: 12,
    borderRadius: radius.sm,
    marginTop: spacing.md,
  },
  legalText: { ...type.caption, color: colors.inkSoft, flex: 1, lineHeight: 18 },

  empty: {
    backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.creamDeep,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  emptyText: { ...type.body, color: colors.inkMuted },

  bottom: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    backgroundColor: colors.cream,
    borderTopWidth: 1, borderTopColor: colors.creamDeep,
  },
});
