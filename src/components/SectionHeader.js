import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

export function SectionHeader({ title, actionText, onActionPress, style }) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>{title}</Text>
      {actionText && (
        <Pressable onPress={onActionPress} style={({ pressed }) => [pressed && { opacity: 0.7 }]}>
          <Text style={styles.action}>{actionText}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3436',
  },
  action: {
    cursor: 'pointer',
    fontSize: 14,
    color: '#4A90D9',
    fontWeight: '500',
  },
});
