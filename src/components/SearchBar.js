import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function SearchBar({ placeholder = '搜索...', value, onChangeText, onSubmit, style }) {
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = () => {
    if (onSubmit && value.trim()) {
      onSubmit(value.trim());
    }
  };

  return (
    <View style={[styles.container, isFocused && styles.focused, style]}>
      <Ionicons name="search" size={18} color="#636E72" style={styles.icon} />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#B2BEC3"
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onSubmitEditing={handleSubmit}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <Pressable onPress={handleSubmit} style={({ pressed }) => [styles.searchBtn, pressed && { opacity: 0.7 }]}>
          <Ionicons name="arrow-forward-circle" size={22} color="#4A90D9" />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F2F5',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  focused: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#4A90D9',
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#2D3436',
    padding: 0,
  },
  searchBtn: {
    cursor: 'pointer',
    marginLeft: 8,
    padding: 2,
  },
});
