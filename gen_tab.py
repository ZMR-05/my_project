"""
Generate all remaining corrupted screen files with correct Pressable conversions.
Each file is written from the original content with correct transformations applied.
"""
import os

base = r'C:\Users\zmr\AppData\Roaming\TRAE SOLO CN\ModularData\ai-agent\work-mode-projects\6a2155c0241bf4738df2f09c\campus-app\src'

def w(rel, content):
    with open(os.path.join(base, rel), 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'Written: {rel}')

# ============================================================
# TabNavigator.js
# ============================================================
w(r'navigation\TabNavigator.js', """\
import React from 'react';
import { Platform, View, Pressable, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Direct imports
import HomeScreen from '../screens/HomeScreen';
import ServicesScreen from '../screens/ServicesScreen';
import PostScreen from '../screens/PostScreen';
import MessagesScreen from '../screens/MessagesScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

// Theme colors
const COLORS = {
  primary: '#4A90D9',
  services: '#FF6B6B',
  post: '#FFD93D',
  messages: '#6BCB77',
  profile: '#9B59B6',
  background: '#F8F9FE',
  tabBarBg: '#FFFFFF',
  inactive: '#B2BEC3',
  textDark: '#2D3436',
};

// Tab configuration
const TAB_CONFIG = [
  { name: 'Home', label: '首页', activeIcon: 'home', inactiveIcon: 'home-outline', color: COLORS.primary },
  { name: 'Services', label: '服务', activeIcon: 'grid', inactiveIcon: 'grid-outline', color: COLORS.services },
  { name: 'Post', label: '发布', activeIcon: 'add-circle', inactiveIcon: 'add-circle-outline', color: COLORS.post },
  { name: 'Messages', label: '消息', activeIcon: 'chatbubble', inactiveIcon: 'chatbubble-outline', color: COLORS.messages },
  { name: 'Profile', label: '我的', activeIcon: 'person', inactiveIcon: 'person-outline', color: COLORS.profile },
];

// Custom tab bar icon
function TabBarIcon({ route, focused }) {
  const config = TAB_CONFIG.find((t) => t.name === route.name);
  if (!config) return null;
  const iconName = focused ? config.activeIcon : config.inactiveIcon;
  const iconColor = focused ? config.color : COLORS.inactive;
  return <Ionicons name={iconName} size={24} color={iconColor} />;
}

// Custom tab label
function TabBarLabel({ route, focused }) {
  const config = TAB_CONFIG.find((t) => t.name === route.name);
  if (!config) return null;
  return (
    <Text style={[
      styles.tabLabel,
      { color: focused ? config.color : COLORS.inactive },
    ]}>
      {config.label}
    </Text>
  );
}

// Special center button for Post tab
function PostTabBarButton({ onPress, accessibilityState }) {
  const isFocused = accessibilityState?.selected;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.postButtonContainer,
        isFocused && styles.postButtonFocused,
        pressed && { opacity: 0.7 },
      ]}
    >
      <Ionicons
        name={isFocused ? 'add-circle' : 'add-circle-outline'}
        size={32}
        color={isFocused ? COLORS.post : COLORS.inactive}
      />
      <Text style={[styles.tabLabel, { color: COLORS.inactive, marginTop: 2 }]}>发布</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  postButtonContainer: {
    cursor: 'pointer',
    top: Platform.OS === 'android' ? -20 : -18,
    justifyContent: 'center',
    alignItems: 'center',
    width: 56,
    height: 72,
    borderRadius: 28,
    backgroundColor: COLORS.background,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  postButtonFocused: {
    backgroundColor: '#FFF9E0',
    ...Platform.select({
      ios: {
        shadowColor: COLORS.post,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
      },
      android: {
        elevation: 12,
      },
    }),
  },
});

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: (props) => <TabBarIcon route={route} {...props} />,
        tabBarLabel: (props) => <TabBarLabel route={route} {...props} />,
        tabBarStyle: {
          backgroundColor: COLORS.tabBarBg,
          borderTopColor: '#E8E8E8',
          borderTopWidth: 0.5,
          height: 60,
          paddingBottom: Platform.OS === 'android' ? 8 : 28,
          paddingTop: 4,
          elevation: 8,
        },
        headerShown: false,
      })}
    >
      {TAB_CONFIG.map((tab) => {
        if (tab.name === 'Post') {
          return (
            <Tab.Screen
              key={tab.name}
              name={tab.name}
              component={PostScreen}
              options={{
                tabBarLabel: () => null,
                tabBarButton: (props) => <PostTabBarButton {...props} />,
              }}
            />
          );
        }

        return (
          <Tab.Screen
            key={tab.name}
            name={tab.name}
            component={
              tab.name === 'Home' ? HomeScreen :
              tab.name === 'Services' ? ServicesScreen :
              tab.name === 'Messages' ? MessagesScreen :
              tab.name === 'Profile' ? ProfileScreen :
              HomeScreen
            }
          />
        );
      })}
    </Tab.Navigator>
  );
}
""")

print('\nTabNavigator done!')
