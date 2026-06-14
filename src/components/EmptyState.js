import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function EmptyState({ icon = 'folder-open-outline', title = '暂无内容', description = '这里还没有内容哦～' }) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={64} color="#B2BEC3" />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#636E72',
    marginTop: 16,
  },
  description: {
    fontSize: 13,
    color: '#B2BEC3',
    marginTop: 8,
  },
});
