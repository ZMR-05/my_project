import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Avatar } from '../components/Avatar';
import WebPressable from '../components/WebPressable';

const COURIER_COLORS = {
  '中通快递': { bg: '#EBF5FF', text: '#4A90D9' },
  '顺丰速运': { bg: '#2D3436', text: '#FFFFFF' },
  '京东快递': { bg: '#FFF0F0', text: '#E74C3C' },
  '韵达快递': { bg: '#F3E8FF', text: '#9B59B6' },
};

const SIZE_LABELS = {
  '小件': 'S',
  '中件': 'M',
  '大件': 'L',
};

const FILTER_TABS = ['全部', '待接单', '进行中', '已完成'];

const STATUS_MAP = {
  全部: null,
  待接单: 'pending',
  进行中: 'in_progress',
  已完成: 'completed',
};

export default function ExpressScreen({ navigation }) {
  const { expressOrders, acceptExpressOrder, user, addBrowseRecord } = useApp();
  const [activeTab, setActiveTab] = useState('全部');

  const pendingCount = useMemo(
    () => expressOrders.filter((o) => o.status === 'pending').length,
    [expressOrders],
  );
  const completedCount = useMemo(
    () => expressOrders.filter((o) => o.status === 'completed').length,
    [expressOrders],
  );
  const totalCount = expressOrders.length;

  const filteredOrders = useMemo(() => {
    if (STATUS_MAP[activeTab] === null) return expressOrders;
    return expressOrders.filter((o) => o.status === STATUS_MAP[activeTab]);
  }, [activeTab, expressOrders]);

  const handleAccept = (order) => {
    Alert.alert('确认接单', `确定要接这个快递单吗？\n${order.courier} ${order.pickupCode}`, [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        onPress: () => {
          acceptExpressOrder(order.id);
          Alert.alert('接单成功！', '您已成功接单，请尽快取件。');
        },
      },
    ]);
  };

  const renderStats = () => (
    <View style={styles.statsRow}>
      <View style={[styles.statCard, styles.statBlue]}>
        <Text style={[styles.statValue, styles.statBlueText]}>{pendingCount}</Text>
        <Text style={[styles.statLabel, styles.statBlueText]}>待取快递</Text>
      </View>
      <View style={[styles.statCard, styles.statGreen]}>
        <Text style={[styles.statValue, styles.statGreenText]}>{completedCount}</Text>
        <Text style={[styles.statLabel, styles.statGreenText]}>今日完成</Text>
      </View>
      <View style={[styles.statCard, styles.statOrange]}>
        <Text style={[styles.statValue, styles.statOrangeText]}>{totalCount}</Text>
        <Text style={[styles.statLabel, styles.statOrangeText]}>累计服务</Text>
      </View>
    </View>
  );

  const renderFilterTabs = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterContainer}
    >
      {FILTER_TABS.map((tab) => (
        <Pressable
          key={tab}
          style={({ pressed }) => [
            styles.filterTab,
            activeTab === tab && styles.filterTabActive,
            pressed && { opacity: 0.7 },
          ]}
          onPress={() => setActiveTab(tab)}
        >
          <Text
            style={[
              styles.filterTabText,
              activeTab === tab && styles.filterTabTextActive,
            ]}
          >
            {tab}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );

  const renderOrderCard = ({ item }) => {
    const courierColor = COURIER_COLORS[item.courier] || {
      bg: '#F0F0F0',
      text: '#636E72',
    };
    const isAccepted = item.status === 'accepted' || item.status === 'in_progress';
    const isCompleted = item.status === 'completed';
    const isOwner = item.requester?.name === user.name;

    const handleCardPress = () => {
      addBrowseRecord({ id: `exp_${item.id}`, title: `${item.courier}代取（${item.size}）`, type: 'express', reward: item.reward, time: '刚刚' });
      navigation.navigate('ExpressDetail', { order: item });
    };

    const handleAcceptPress = () => {
      handleAccept(item);
    };

    return (
      <View style={[styles.card, { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 }]}>
        {/* Top row: courier badge + size + reward */}
        <Pressable onPress={handleCardPress} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
          <View style={styles.cardTopRow}>
            <View style={styles.cardTopLeft}>
              <View
                style={[
                  styles.courierBadge,
                  { backgroundColor: courierColor.bg },
                ]}
              >
                <Text style={[styles.courierText, { color: courierColor.text }]}>
                  {item.courier}
                </Text>
              </View>
              <View style={styles.sizeBadge}>
                <Text style={styles.sizeText}>{SIZE_LABELS[item.size] || item.size}</Text>
              </View>
            </View>
            <View style={styles.rewardContainer}>
              <Text style={styles.rewardSymbol}>¥</Text>
              <Text style={styles.rewardValue}>{item.reward}</Text>
            </View>
          </View>

          {/* Pickup code - prominent */}
          <View style={styles.pickupCodeContainer}>
            <Ionicons name="barcode-outline" size={18} color="#636E72" />
            <Text style={styles.pickupCode}>{item.pickupCode}</Text>
          </View>

          {/* Location */}
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} color="#636E72" />
            <Text style={styles.infoText}>{item.location}</Text>
          </View>

          {/* Description */}
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>

          {/* Deadline */}
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={14} color="#F39C12" />
            <Text style={[styles.infoText, styles.deadlineText]}>
              {item.deadline}
            </Text>
          </View>
        </Pressable>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Bottom row: requester + accept button */}
        <View style={styles.cardBottomRow}>
          <View style={styles.requesterInfo}>
            <Avatar name={item.requester?.name || '匿名'} size={28} />
            <View style={styles.requesterTextContainer}>
              <Text style={styles.requesterName}>{item.requester?.name || '匿名'}</Text>
              <Text style={styles.requesterPhone}>{item.requester?.phone || ''}</Text>
            </View>
          </View>
          {isCompleted ? (
              <View style={[styles.acceptButton, styles.acceptButtonDisabled]}>
                <Text style={[styles.acceptButtonText, styles.acceptButtonTextDisabled]}>已完成</Text>
              </View>
            ) : isAccepted ? (
              <View style={[styles.acceptButton, styles.acceptButtonDisabled]}>
                <Text style={[styles.acceptButtonText, styles.acceptButtonTextDisabled]}>已接单</Text>
              </View>
            ) : (
              <WebPressable
                style={({ pressed }) => [
                  styles.acceptButton,
                  pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] }
                ]}
                onPress={handleAcceptPress}
              >
                <Text style={styles.acceptButtonText}>接单</Text>
              </WebPressable>
            )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>快递代拿</Text>
        <WebPressable
          style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.7 }]}
          onPress={() => navigation.navigate('MainTabs', { screen: 'Post', params: { type: 'express' } })}
        >
          <Text style={styles.headerButtonText}>发布需求</Text>
        </WebPressable>
      </View>

      {/* Stats */}
      {renderStats()}

      {/* Filter Tabs */}
      {renderFilterTabs()}

      {/* Order List */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={48} color="#C0C0C0" />
            <Text style={styles.emptyText}>暂无相关订单</Text>
          </View>
        }
      />

      {/* FAB */}
      <WebPressable
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.7 }]}
        onPress={() => navigation.navigate('MainTabs', { screen: 'Post', params: { type: 'express' } })}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </WebPressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 16 : 8,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
  },
  headerButton: {
    cursor: 'pointer',
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#4A90D9',
    borderRadius: 20,
  },
  headerButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  statBlue: {
    backgroundColor: '#EBF5FF',
  },
  statGreen: {
    backgroundColor: '#E8F8EC',
  },
  statOrange: {
    backgroundColor: '#FFF3E0',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  statBlueText: {
    color: '#4A90D9',
  },
  statGreenText: {
    color: '#6BCB77',
  },
  statOrangeText: {
    color: '#FF8C42',
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  filterTab: {
    cursor: 'pointer',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E8E8EE',
  },
  filterTabActive: {
    backgroundColor: '#4A90D9',
    borderColor: '#4A90D9',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#636E72',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingBottom: 100,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  courierBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  courierText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sizeBadge: {
    marginLeft: 8,
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sizeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#636E72',
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  rewardSymbol: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6BCB77',
  },
  rewardValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6BCB77',
  },
  pickupCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 10,
  },
  pickupCode: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3436',
    letterSpacing: 2,
    marginLeft: 8,
    fontFamily: 'monospace',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#636E72',
    marginLeft: 6,
  },
  deadlineText: {
    color: '#F39C12',
  },
  description: {
    fontSize: 13,
    color: '#636E72',
    lineHeight: 18,
    marginBottom: 6,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 10,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requesterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requesterTextContainer: {
    marginLeft: 8,
  },
  requesterName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D3436',
  },
  requesterPhone: {
    fontSize: 11,
    color: '#B2BEC3',
    marginTop: 1,
  },
  acceptButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#6BCB77',
    borderRadius: 20,
  },
  acceptButtonDisabled: {
    backgroundColor: '#C0C0C0',
  },
  acceptButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  acceptButtonTextDisabled: {
    color: '#FFFFFF',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 14,
    color: '#C0C0C0',
    marginTop: 12,
  },
  fab: {
    cursor: 'pointer',
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4A90D9',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#4A90D9',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
});
