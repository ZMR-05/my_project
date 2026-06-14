import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const AVATAR_COLORS = ['#4A90D9', '#FF6B6B', '#6BCB77', '#FFD93D', '#9B59B6', '#FF8C42'];

export function Avatar({ name, size = 40, style }) {
  const colorIndex = name ? name.charCodeAt(0) % AVATAR_COLORS.length : 0;
  const bgColor = AVATAR_COLORS[colorIndex];
  const initial = name ? name.charAt(0) : '?';

  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: bgColor }, style]}>
      <Text style={[styles.text, { fontSize: size * 0.4 }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
