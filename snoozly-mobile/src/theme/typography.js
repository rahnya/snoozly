// ────────────────────────────────────────────
// SNOOZLY · TYPOGRAPHY DISCIPLINE
// League Spartan ⟶ titres & logo
// Manrope ⟶ UI texte (remplace Glacial Indifference)
// Cormorant Garamond italic ⟶ questions humaines
//
// Polices chargées via @expo-google-fonts/* dans App.js
// (mappées sur les noms custom ci-dessous)
// ────────────────────────────────────────────

export const fonts = {
  titleRegular:  'LeagueSpartan-Regular',
  titleMedium:   'LeagueSpartan-Medium',
  titleSemi:     'LeagueSpartan-SemiBold',
  titleBold:     'LeagueSpartan-Bold',

  uiLight:       'Manrope-Light',
  uiRegular:     'Manrope-Regular',
  uiMedium:      'Manrope-Medium',
  uiSemi:        'Manrope-SemiBold',
  uiBold:        'Manrope-Bold',

  emRegular:     'CormorantGaramond-Regular',
  emItalic:      'CormorantGaramond-Italic',
  emMedium:      'CormorantGaramond-Medium',
  emLightItalic: 'CormorantGaramond-LightItalic',
};

export const type = {
  display: {
    fontFamily: fonts.emLightItalic,
    fontSize: 42,
    lineHeight: 44,
    letterSpacing: -0.8,
  },
  displayLarge: {
    fontFamily: fonts.emLightItalic,
    fontSize: 56,
    lineHeight: 56,
    letterSpacing: -1.4,
  },
  displaySmall: {
    fontFamily: fonts.emLightItalic,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.6,
  },
  question: {
    fontFamily: fonts.emItalic,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  logo: {
    fontFamily: fonts.titleBold,
    fontSize: 56,
    letterSpacing: -2.2,
  },
  titleXL: {
    fontFamily: fonts.titleSemi,
    fontSize: 28,
    letterSpacing: -1,
  },
  titleL: {
    fontFamily: fonts.titleSemi,
    fontSize: 22,
    letterSpacing: -0.8,
  },
  bodyL: {
    fontFamily: fonts.uiRegular,
    fontSize: 16,
    lineHeight: 24,
  },
  body: {
    fontFamily: fonts.uiRegular,
    fontSize: 14,
    lineHeight: 22,
  },
  bodyM: {
    fontFamily: fonts.uiMedium,
    fontSize: 14,
    lineHeight: 20,
  },
  bodyS: {
    fontFamily: fonts.uiRegular,
    fontSize: 13,
    lineHeight: 18,
  },
  caption: {
    fontFamily: fonts.uiRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  label: {
    fontFamily: fonts.uiSemi,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  labelS: {
    fontFamily: fonts.uiSemi,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  labelXS: {
    fontFamily: fonts.uiSemi,
    fontSize: 9,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  button: {
    fontFamily: fonts.uiSemi,
    fontSize: 15,
    letterSpacing: -0.2,
  },
  data: {
    fontFamily: fonts.uiMedium,
    fontSize: 13,
    letterSpacing: 0.4,
  },
};
