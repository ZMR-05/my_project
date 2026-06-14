"""
This script restores all 14 remaining corrupted files and applies correct
TouchableOpacity -> Pressable conversions.
"""
import os

base = r'C:\Users\zmr\AppData\Roaming\TRAE SOLO CN\ModularData\ai-agent\work-mode-projects\6a2155c0241bf4738df2f09c\campus-app\src'

def write_file(rel_path, content):
    fpath = os.path.join(base, rel_path)
    with open(fpath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'Written: {rel_path}')

# ============================================================
# SearchBar.js
# ============================================================
write_file(r'components\SearchBar.js', r"""import React, { useState } from 'react';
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
""")

# ============================================================
# SectionHeader.js
# ============================================================
write_file(r'components\SectionHeader.js', r"""import React from 'react';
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
""")

# ============================================================
# Card.js
# ============================================================
write_file(r'components\Card.js', r"""import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { theme } from '../theme';

export function Card({ children, style, onPress, ...props }) {
  if (onPress) {
    return (
      <Pressable
        style={({ pressed }) => [
          styles.card,
          style,
          pressed && { opacity: 0.7 },
        ]}
        onPress={onPress}
        {...props}
      >
        {children}
      </Pressable>
    );
  }
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
}

export function CardTitle({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function CardSubtitle({ children, style }) {
  return <Text style={[styles.subtitle, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    cursor: 'pointer',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: 'rgba(0,0,0,0.06)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#636E72',
    marginBottom: 8,
  },
});
""")

print('\nSmall components done!')
