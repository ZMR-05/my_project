// Web platform fixes must be imported first
import './src/utils/webFixes';

import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AppProvider>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor="#F8F9FE" />
        <AppNavigator />
      </SafeAreaProvider>
    </AppProvider>
  );
}
