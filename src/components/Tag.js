import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const TAG_COLORS = {
  blue: { bg: '#EBF5FF', text: '#4A90D9' },
  red: { bg: '#FFF0F0', text: '#FF6B6B' },
  green: { bg: '#E8F8EC', text: '#6BCB77' },
  yellow: { bg: '#FFF8E1', text: '#F5A623' },
  purple: { bg: '#F3E8FF', text: '#9B59B6' },
  gray: { bg: '#F0F0F0', text: '#636E72' },
};

export function Tag({ text, color = 'blue', style }) {
  const colors = TAG_COLORS[color] || TAG_COLORS.blue;
  return (
    <View style={[styles.tag, { backgroundColor: colors.bg }, style]}>
      <Text style={[styles.text, { color: colors.text }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: '500',
  },
});
