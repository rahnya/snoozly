import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../theme';

/**
 * QRPattern — visualisation pseudo QR code
 * Pour la démo. En prod, utilise `react-native-qrcode-svg` avec la vraie data.
 */
export default function QRPattern({ size = 180, dark = true, accent }) {
  // Pattern fixé pour l'effet visuel
  const pattern = [
    1,1,1,1,1,1,1,0,1,1,0,1,1,1,1,1,
    1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,0,
    1,0,1,1,1,0,1,0,1,0,0,1,1,0,1,1,
    1,0,1,1,1,0,1,0,1,1,0,0,1,0,1,1,
    1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,0,
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,
    0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,
    0,1,1,0,1,0,1,1,0,0,1,0,1,1,0,1,
    1,0,0,1,0,1,0,1,1,1,0,1,0,1,1,0,
    1,1,0,1,1,1,1,0,0,1,1,0,1,0,0,1,
    0,1,0,0,1,0,1,1,1,0,1,1,1,1,1,0,
    1,0,1,1,0,1,0,0,1,1,0,0,0,1,0,1,
    0,0,0,0,0,0,0,0,1,0,1,1,1,1,0,1,
    1,1,1,1,1,1,1,0,1,1,1,0,0,1,0,1,
    1,0,0,0,0,0,1,0,0,0,1,1,1,0,1,1,
    1,0,1,1,1,0,1,0,1,0,0,1,0,1,0,0,
  ];

  const gridSize = 16;
  const cellSize = (size - 16) / gridSize;
  const bgColor = dark ? colors.navy : colors.cream;
  const cellColor = dark ? colors.cream : colors.navy;

  return (
    <View style={[
      styles.frame,
      {
        width: size,
        height: size,
        backgroundColor: bgColor,
        padding: 8,
      },
    ]}>
      <View style={styles.grid}>
        {pattern.map((v, i) => (
          <View
            key={i}
            style={{
              width: cellSize,
              height: cellSize,
              backgroundColor: v ? cellColor : 'transparent',
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: 6 },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
