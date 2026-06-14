import React from 'react';
import { TouchableOpacity, Platform, StyleSheet } from 'react-native';

/**
 * WebPressable - A cross-platform touchable that works reliably on web.
 *
 * React Native Web's Pressable sometimes doesn't fire onPress in ScrollView
 * or nested scenarios. TouchableOpacity has better web compatibility.
 */
export default function WebPressable({ onPress, style, children, disabled, ...props }) {
  // Convert style function to object for TouchableOpacity compatibility
  const resolvedStyle = typeof style === 'function'
    ? style({ pressed: false, hovered: false })
    : style;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={resolvedStyle}
      disabled={disabled}
      activeOpacity={0.7}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
}
