import React, { useEffect, useRef } from 'react';
import { View, Image, Animated, Easing, StyleSheet } from 'react-native';

// ────────────────────────────────────────────────────────────
// Snoo — composant mascotte (uniquement version capuche relevée)
// PNG sans fond (transparence native)
// Variants:
//   focus / wave / jump / read → hood-up (image 2)
//   sleep                      → cocoon (image 3)
//   stand                      → hood-up standing (image 4)
// ────────────────────────────────────────────────────────────

const ASSETS = {
  focus: require('../../assets/mascot/snoo-focus.png'),
  wave:  require('../../assets/mascot/snoo-wave.png'),
  jump:  require('../../assets/mascot/snoo-focus.png'),   // legacy alias → hood-up
  read:  require('../../assets/mascot/snoo-focus.png'),   // legacy alias → hood-up
  stand: require('../../assets/mascot/snoo-stand.png'),
  sleep: require('../../assets/mascot/snoo-sleep.png'),
};

// width / height ratios (calculés depuis les vraies images)
const ASPECTS = {
  focus: 500 / 823,
  wave:  500 / 823,
  jump:  500 / 823,
  read:  500 / 823,
  stand: 500 / 890,
  sleep: 500 / 485,
};

/**
 * <Snoo variant="focus|wave|sleep|stand"
 *       size={120}
 *       animation="float|breathe|none" />
 */
export default function Snoo({
  variant = 'focus',
  size = 120,
  animation = 'float',
  style,
}) {
  const v = ASSETS[variant] ? variant : 'focus';
  const aspect = ASPECTS[v] || 0.55;
  const w = size;
  const h = size / aspect;

  const transY = useRef(new Animated.Value(0)).current;
  const scale  = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (animation === 'float') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(transY, { toValue: -6, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(transY, { toValue:  0, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    } else if (animation === 'breathe') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.04, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1.00, duration: 4000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    }
  }, [animation, transY, scale]);

  return (
    <Animated.View
      style={[
        styles.wrap,
        { width: w, height: h, transform: [{ translateY: transY }, { scale }] },
        style,
      ]}
    >
      <Image
        source={ASSETS[v]}
        style={[styles.img, { width: w, height: h }]}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  img:  {},
});
