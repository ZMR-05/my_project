import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TabNavigator from './TabNavigator';

// Direct imports - list screens
import SecondHandScreen from '../screens/SecondHandScreen';
import FoodScreen from '../screens/FoodScreen';
import ExpressScreen from '../screens/ExpressScreen';
import LostFoundScreen from '../screens/LostFoundScreen';
import SocialScreen from '../screens/SocialScreen';
import CarpoolScreen from '../screens/CarpoolScreen';
import JobScreen from '../screens/JobScreen';

// Direct imports - detail screens
import SecondHandDetailScreen from '../screens/detail/SecondHandDetailScreen';
import RestaurantDetailScreen from '../screens/detail/RestaurantDetailScreen';
import ExpressDetailScreen from '../screens/detail/ExpressDetailScreen';
import LostFoundDetailScreen from '../screens/detail/LostFoundDetailScreen';
import UserProfileScreen from '../screens/detail/UserProfileScreen';
import NewsDetailScreen from '../screens/detail/NewsDetailScreen';
import CarpoolDetailScreen from '../screens/detail/CarpoolDetailScreen';
import JobDetailScreen from '../screens/detail/JobDetailScreen';

// Direct imports - profile screens
import OrdersScreen from '../screens/OrdersScreen';
import AddressScreen from '../screens/AddressScreen';

// Direct imports - chat screens
import ChatScreen from '../screens/ChatScreen';
import ChatListScreen from '../screens/ChatListScreen';

const Stack = createNativeStackNavigator();

// Common screen options for detail screens
const detailScreenOptions = {
  headerShown: true,
  headerBackTitleVisible: false,
  headerTintColor: '#333333',
  headerStyle: {
    backgroundColor: '#F8F9FE',
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTitleStyle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333333',
  },
};

// Common screen options for list screens
const listScreenOptions = {
  headerShown: true,
  headerBackTitleVisible: false,
  headerTintColor: '#333333',
  headerStyle: {
    backgroundColor: '#F8F9FE',
    elevation: 0,
    shadowOpacity: 0,
  },
  headerTitleStyle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333333',
  },
};

// Screen route configuration
const LIST_ROUTES = [
  { name: 'SecondHand', title: '二手转卖' },
  { name: 'Food', title: '校内点餐' },
  { name: 'Express', title: '快递代拿' },
  { name: 'LostFound', title: '失物招领' },
  { name: 'Social', title: '校园交友' },
  { name: 'Carpool', title: '拼车拼团' },
  { name: 'Job', title: '兼职信息' },
];

const DETAIL_ROUTES = [
  { name: 'SecondHandDetail', title: '二手详情' },
  { name: 'RestaurantDetail', title: '餐厅详情' },
  { name: 'ExpressDetail', title: '快递详情' },
  { name: 'LostFoundDetail', title: '失物招领详情' },
  { name: 'UserProfile', title: '用户主页' },
  { name: 'NewsDetail', title: '新闻详情' },
  { name: 'CarpoolDetail', title: '拼车详情' },
  { name: 'JobDetail', title: '兼职详情' },
];

const PROFILE_ROUTES = [
  { name: 'Orders', title: '我的订单' },
  { name: 'Address', title: '地址管理' },
  { name: 'ChatList', title: '聊天' },
  { name: 'Chat', title: '聊天' },
];

// Direct component mapping for list screens
const LIST_SCREEN_COMPONENTS = {
  SecondHand: SecondHandScreen,
  Food: FoodScreen,
  Express: ExpressScreen,
  LostFound: LostFoundScreen,
  Social: SocialScreen,
  Carpool: CarpoolScreen,
  Job: JobScreen,
};

// Direct component mapping for detail screens
const DETAIL_SCREEN_COMPONENTS = {
  SecondHandDetail: SecondHandDetailScreen,
  RestaurantDetail: RestaurantDetailScreen,
  ExpressDetail: ExpressDetailScreen,
  LostFoundDetail: LostFoundDetailScreen,
  UserProfile: UserProfileScreen,
  NewsDetail: NewsDetailScreen,
  CarpoolDetail: CarpoolDetailScreen,
  JobDetail: JobDetailScreen,
};

// Direct component mapping for profile screens
const PROFILE_SCREEN_COMPONENTS = {
  Orders: OrdersScreen,
  Address: AddressScreen,
  ChatList: ChatListScreen,
  Chat: ChatScreen,
};

export default function AppNavigator() {
  return (
    <NavigationContainer
      theme={{
        dark: false,
        colors: {
          primary: '#4A90D9',
          background: '#F8F9FE',
          card: '#FFFFFF',
          text: '#333333',
          border: '#E8E8E8',
          notification: '#FF6B6B',
        },
        fonts: {
          regular: { fontFamily: 'System', fontWeight: '400' },
          medium: { fontFamily: 'System', fontWeight: '500' },
          bold: { fontFamily: 'System', fontWeight: '700' },
          heavy: { fontFamily: 'System', fontWeight: '900' },
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#F8F9FE' },
        }}
      >
        <Stack.Screen name="MainTabs" component={TabNavigator} />

        {/* List screens */}
        {LIST_ROUTES.map((route) => (
          <Stack.Screen
            key={route.name}
            name={route.name}
            component={LIST_SCREEN_COMPONENTS[route.name]}
            options={{
              ...listScreenOptions,
              title: route.title,
            }}
          />
        ))}

        {/* Detail screens */}
        {DETAIL_ROUTES.map((route) => (
          <Stack.Screen
            key={route.name}
            name={route.name}
            component={DETAIL_SCREEN_COMPONENTS[route.name]}
            options={{
              ...detailScreenOptions,
              title: route.title,
            }}
          />
        ))}

        {/* Profile screens */}
        {PROFILE_ROUTES.map((route) => (
          <Stack.Screen
            key={route.name}
            name={route.name}
            component={PROFILE_SCREEN_COMPONENTS[route.name]}
            options={{
              ...detailScreenOptions,
              title: route.title,
            }}
          />
        ))}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
