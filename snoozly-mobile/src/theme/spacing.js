// ────────────────────────────────────────────
// SNOOZLY · SPACING SCALE
// ────────────────────────────────────────────
export const spacing = {
  xxs: 4,
  xs:  8,
  sm:  12,
  md:  16,
  lg:  20,
  xl:  24,
  xxl: 32,
  xxxl: 48,
  huge: 64,
};

// Forme Snoozly · 2 coins arrondis opposés
export const radius = {
  xs: 6,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 32,
  pill: 100,
  full: 9999,
};

// Forme Snoozly signature (top-left + bottom-right)
export const snoozlyShape = (size = 24) => ({
  borderTopLeftRadius: size,
  borderBottomRightRadius: size,
  borderTopRightRadius: 0,
  borderBottomLeftRadius: 0,
});

export const shadow = {
  xs: {
    shadowColor: '#1F3E5C',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  sm: {
    shadowColor: '#1F3E5C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  md: {
    shadowColor: '#1F3E5C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
  lg: {
    shadowColor: '#1F3E5C',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.18,
    shadowRadius: 32,
    elevation: 10,
  },
  cta: {
    shadowColor: '#1F3E5C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 5,
  },
  ctaCopper: {
    shadowColor: '#C18650',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 5,
  },
};
