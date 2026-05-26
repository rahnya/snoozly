import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { colors } from '../theme';

const AnimatedG = Animated.createAnimatedComponent(G);

/**
 * Mire — mascotte Snoozly
 * 3 cercles concentriques + 1 point central
 * Variants: static | pulse | breathe
 */
export default function Mire({
  size = 60,
  color = colors.copper,
  variant = 'static',
  strokeWidth = 1.5,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (variant === 'pulse') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 0.88,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(opacityAnim, {
            toValue: 0.65,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else if (variant === 'breathe') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.18,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [variant, scaleAnim, opacityAnim]);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <AnimatedG
          style={{
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
            transformOrigin: '50 50',
          }}
        >
          <Circle
            cx="50" cy="50" r="42"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            opacity={0.25}
          />
          <Circle
            cx="50" cy="50" r="30"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            opacity={0.5}
          />
          <Circle
            cx="50" cy="50" r="18"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth + 0.3}
            opacity={0.75}
          />
          <Circle cx="50" cy="50" r="8" fill={color} />
        </AnimatedG>
      </Svg>
    </View>
  );
}
