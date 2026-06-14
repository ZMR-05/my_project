import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { SectionHeader } from '../components/SectionHeader';
import { campusNews } from '../data/mockData';

// ---- Services Data with correct LIST screen routes ----
const SERVICES = [
  {
    id: '1',
    name: '二手转卖',
    description: '闲置好物，低价淘',
    count: '128件在售',
    icon: 'cart-outline',
    color: '#FF6B6B',
    route: 'SecondHand',
  },
  {
    id: '2',
    name: '校内点餐',
    description: '美食送到宿舍楼下',
    count: '15家店铺',
    icon: 'restaurant-outline',
    color: '#FF8C42',
    route: 'Food',
  },
  {
    id: '3',
    name: '快递代拿',
    description: '帮你跑腿取快递',
    count: '6个待取',
    icon: 'cube-outline',
    color: '#4A90D9',
    route: 'Express',
  },
  {
    id: '4',
    name: '失物招领',
    description: '寻回你的宝贝',
    count: '12条信息',
    icon: 'search-outline',
    color: '#9B59B6',
    route: 'LostFound',
  },
  {
    id: '5',
    name: '校园交友',
    description: '认识有趣的灵魂',
    count: '86位在线',
    icon: 'people-outline',
    color: '#E91E63',
    route: 'Social',
  },
  {
    id: '6',
    name: '拼车拼团',
    description: '一起出行更划算',
    count: '8个进行中',
    icon: 'car-outline',
    color: '#6BCB77',
    route: 'Carpool',
  },
  {
    id: '7',
    name: '兼职信息',
    description: '赚取零花钱',
    count: '15个岗位',
    icon: 'briefcase-outline',
    color: '#FFD93D',
    route: 'Job',
  },
  {
    id: '8',
    name: '校园资讯',
    description: '校园动态一手掌握',
    count: '5条新消息',
    icon: 'newspaper-outline',
    color: '#00BCD4',
    route: 'NewsDetail',
  },
];

// ---- Recent Activity Data ----
const RECENT_ACTIVITIES = [
  {
    id: 'a1',
    type: 'secondhand',
    route: 'SecondHand',
    icon: 'cart-outline',
    color: '#FF6B6B',
    title: '小明 发布了二手商品',
    description: '九成新考研英语全套资料 - ¥45',
    time: '10分钟前',
  },
  {
    id: 'a2',
    type: 'food',
    route: 'Food',
    icon: 'restaurant-outline',
    color: '#FF8C42',
    title: '麻辣香锅 更新了菜单',
    description: '新增招牌菜：蒜蓉粉丝虾',
    time: '30分钟前',
  },
  {
    id: 'a3',
    type: 'express',
    route: 'Express',
    icon: 'cube-outline',
    color: '#4A90D9',
    title: '小张 发布了快递代取',
    description: '南区快递柜 5-2-3456，奖励¥3',
    time: '1小时前',
  },
  {
    id: 'a4',
    type: 'social',
    route: 'Social',
    icon: 'people-outline',
    color: '#E91E63',
    title: '林小雨 上线了',
    description: '想认识更多喜欢音乐的朋友',
    time: '2小时前',
  },
  {
    id: 'a5',
    type: 'carpool',
    route: 'Carpool',
    icon: 'car-outline',
    color: '#6BCB77',
    title: '小李 发起了拼车',
    description: '周五拼车去火车站，还剩3个座位',
    time: '3小时前',
  },
  {
    id: 'a6',
    type: 'job',
    route: 'Job',
    icon: 'briefcase-outline',
    color: '#FFD93D',
    title: '星巴克发布了兼职',
    description: '大学城店招人，18元/小时',
    time: '5小时前',
  },
];

// ---- Activity type to route mapping ----
const ACTIVITY_ROUTE_MAP = {
  secondhand: 'SecondHand',
  food: 'Food',
  express: 'Express',
  social: 'Social',
  carpool: 'Carpool',
  job: 'Job',
  lostfound: 'LostFound',
  news: 'NewsDetail',
};

export default function ServicesScreen({ navigation }) {
  // ---- Service Card Press Handler ----
  const handleServicePress = (service) => {
    if (service.route === 'NewsDetail') {
      // 校园资讯 -> navigate to NewsDetail with first news item
      if (campusNews.length > 0) {
        navigation.navigate('NewsDetail', { newsItem: campusNews[0] });
      } else {
        Alert.alert('校园资讯', '暂无资讯内容');
      }
    } else {
      navigation.navigate(service.route);
    }
  };

  // ---- Activity Item Press Handler ----
  const handleActivityPress = (activity) => {
    const route = ACTIVITY_ROUTE_MAP[activity.type] || activity.route;
    if (route) {
      if (route === 'NewsDetail') {
        if (campusNews.length > 0) {
          navigation.navigate('NewsDetail', { newsItem: campusNews[0] });
        }
      } else {
        navigation.navigate(route);
      }
    }
  };

  // ---- "查看全部" Press Handler ----
  const handleViewAllActivities = () => {
    Alert.alert('最近动态', '查看全部动态功能开发中，敬请期待', [
      { text: '好的', style: 'cancel' },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      bounces={true}
    >
      {/* ---- Header ---- */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>校园服务</Text>
        <Text style={styles.headerSubtitle}>一站式校园生活平台</Text>
      </View>

      {/* ---- Service Categories Grid ---- */}
      <View style={styles.servicesGrid}>
        {SERVICES.map((service) => (
          <Pressable
            key={service.id}
            style={({ pressed }) => [styles.serviceCard, pressed && { opacity: 0.7 }]}
            onPress={() => handleServicePress(service)}
          >
            <LinearGradient
              colors={[service.color + '12', service.color + '08']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.serviceCardGradient}
            >
              <View style={styles.serviceIconBox}>
                <Ionicons
                  name={service.icon}
                  size={28}
                  color={service.color}
                />
              </View>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.serviceDescription}>
                {service.description}
              </Text>
              <View style={styles.serviceCountRow}>
                <View
                  style={[
                    styles.serviceCountDot,
                    { backgroundColor: service.color },
                  ]}
                />
                <Text style={styles.serviceCount}>{service.count}</Text>
              </View>
            </LinearGradient>
          </Pressable>
        ))}
      </View>

      {/* ---- Recent Activity Section ---- */}
      <SectionHeader
        title="最近动态"
        actionText="查看全部"
        onActionPress={handleViewAllActivities}
      />
      <View style={styles.activityList}>
        {RECENT_ACTIVITIES.map((activity) => (
          <Pressable
            key={activity.id}
            style={({ pressed }) => [styles.activityItem, pressed && { opacity: 0.7 }]}
            onPress={() => handleActivityPress(activity)}
          >
            <View
              style={[
                styles.activityIconBox,
                { backgroundColor: activity.color + '15' },
              ]}
            >
              <Ionicons
                name={activity.icon}
                size={18}
                color={activity.color}
              />
            </View>
            <View style={styles.activityContent}>
              <Text style={styles.activityTitle}>{activity.title}</Text>
              <Text style={styles.activityDescription} numberOfLines={1}>
                {activity.description}
              </Text>
            </View>
            <Text style={styles.activityTime}>{activity.time}</Text>
          </Pressable>
        ))}
      </View>

      {/* Bottom spacing */}
      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },

  // ---- Header ----
  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#2D3436',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#636E72',
    marginTop: 4,
  },

  // ---- Services Grid ----
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  serviceCard: {
    cursor: 'pointer',    width: '48%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  serviceCardGradient: {
    padding: 16,
    borderRadius: 16,
  },
  serviceIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: 'rgba(0,0,0,0.04)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#636E72',
    marginBottom: 10,
  },
  serviceCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceCountDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  serviceCount: {
    fontSize: 12,
    color: '#636E72',
    fontWeight: '500',
  },

  // ---- Recent Activity ----
  activityList: {
    paddingHorizontal: 16,
  },
  activityItem: {
    cursor: 'pointer',    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: 'rgba(0,0,0,0.04)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  activityIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 2,
  },
  activityDescription: {
    fontSize: 12,
    color: '#636E72',
  },
  activityTime: {
    fontSize: 11,
    color: '#B2BEC3',
    marginLeft: 8,
  },

  // ---- Bottom Spacing ----
  bottomSpacing: {
    height: 20,
  },
});
