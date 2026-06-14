import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../components/Avatar';
import { PriceTag } from '../components/PriceTag';
import { useApp } from '../context/AppContext';
import WebPressable from '../components/WebPressable';

// ---- Tab Toggle Component ----
function TabToggle({ activeTab, onTabChange }) {
  return (
    <View style={styles.tabContainer}>
      <Pressable
        style={[styles.tabButton, activeTab === 'carpool' && styles.tabButtonActiveCarpool]}
        onPress={() => onTabChange('carpool')}
      >
        <Ionicons
          name="car-outline"
          size={16}
          color={activeTab === 'carpool' ? '#FFFFFF' : '#4A90D9'}
          style={styles.tabIcon}
        />
        <Text style={[styles.tabText, activeTab === 'carpool' && styles.tabTextActive]}>
          拼车出行
        </Text>
      </Pressable>
      <Pressable
        style={[styles.tabButton, activeTab === 'groupbuy' && styles.tabButtonActiveGroupBuy]}
        onPress={() => onTabChange('groupbuy')}
      >
        <Ionicons
          name="bag-handle-outline"
          size={16}
          color={activeTab === 'groupbuy' ? '#FFFFFF' : '#FF8C42'}
          style={styles.tabIcon}
        />
        <Text style={[styles.tabText, activeTab === 'groupbuy' && styles.tabTextActive]}>
          拼团优惠
        </Text>
      </Pressable>
    </View>
  );
}

// ---- Progress Bar Component ----
function ProgressBar({ current, total, color }) {
  const progress = Math.min(current / total, 1);
  return (
    <View style={styles.progressBarContainer}>
      <View style={styles.progressBarTrack}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${progress * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={styles.progressText}>
        {current}/{total}
      </Text>
    </View>
  );
}

// ---- Carpool Card ----
function CarpoolCard({ item, onPress, onJoin, isFull, hasJoined }) {
  const totalSeats = item.seats || 4;

  return (
    <Pressable onPress={() => onPress(item)}>
      <View style={[styles.card, { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 }]}>
        {/* Route visualization */}
        <View style={styles.routeRow}>
          <View style={styles.routePoint}>
            <View style={[styles.routeDot, { backgroundColor: '#4A90D9' }]} />
            <Text style={styles.routeText} numberOfLines={1}>
              {item.departure}
            </Text>
          </View>
          <View style={styles.routeArrowContainer}>
            <View style={styles.routeLine} />
            <Ionicons name="arrow-forward" size={16} color="#4A90D9" />
            <View style={styles.routeLine} />
          </View>
          <View style={styles.routePoint}>
            <View style={[styles.routeDot, { backgroundColor: '#FF6B6B' }]} />
            <Text style={styles.routeText} numberOfLines={1}>
              {item.destination}
            </Text>
          </View>
        </View>

        {/* Departure time */}
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={14} color="#636E72" />
          <Text style={styles.infoText}>{item.departureTime}</Text>
        </View>

        {/* Seats info */}
        <View style={styles.seatsRow}>
          <Ionicons name="people-outline" size={14} color="#636E72" />
          <Text style={styles.infoText}>座位</Text>
          <View style={styles.progressBarWrapper}>
            <ProgressBar
              current={item.currentPassengers}
              total={totalSeats}
              color="#4A90D9"
            />
          </View>
        </View>

        {/* Cost per person */}
        <View style={styles.costRow}>
          <Text style={styles.costLabel}>人均费用</Text>
          <Text style={styles.costValue}>¥{item.cost}</Text>
          <Text style={styles.costUnit}>/人</Text>
        </View>

        {/* Description */}
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        {/* Bottom row: creator + join button */}
        <View style={styles.bottomRow}>
          <View style={styles.creatorRow}>
            <Avatar name={item.creator.name} size={24} />
            <Text style={styles.creatorName}>{item.creator.name}</Text>
            <Text style={styles.createTime}>{item.createTime}</Text>
          </View>
          <Pressable
            style={[
              styles.joinButton,
              isFull && styles.joinButtonDisabled,
              hasJoined && styles.joinButtonDisabled,
            ]}
            disabled={isFull || hasJoined}
            onPress={(e) => { e.stopPropagation(); onJoin(item); }}
          >
            <Text
              style={[
                styles.joinButtonText,
                isFull && styles.joinButtonTextDisabled,
                hasJoined && styles.joinButtonTextDisabled,
              ]}
            >
              {isFull ? '已满' : hasJoined ? '已加入' : '加入'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

// ---- Group Buy Card ----
function GroupBuyCard({ item, onPress, onJoin, isFormed, hasJoined }) {
  return (
    <Pressable onPress={() => onPress(item)}>
      <View style={[styles.card, { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 }]}>
        {/* Product image placeholder */}
        <View style={styles.productRow}>
          <View style={styles.productImagePlaceholder}>
            <Ionicons name="pricetag-outline" size={32} color="#FF8C42" />
          </View>
          <View style={styles.productInfo}>
            <Text style={styles.productTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <PriceTag price={item.groupPrice} originalPrice={item.originalPrice} />
          </View>
        </View>

        {/* Progress */}
        <View style={styles.seatsRow}>
          <Ionicons name="people-outline" size={14} color="#636E72" />
          <Text style={styles.infoText}>成团进度</Text>
          <View style={styles.progressBarWrapper}>
            <ProgressBar
              current={item.currentPeople}
              total={item.minPeople}
              color="#FF8C42"
            />
          </View>
        </View>

        {/* Deadline */}
        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={14} color="#FF6B6B" />
          <Text style={styles.deadlineText}>截止时间: {item.deadline}</Text>
        </View>

        {/* Description */}
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        {/* Bottom row: creator + join button */}
        <View style={styles.bottomRow}>
          <View style={styles.creatorRow}>
            <Avatar name={item.creator.name} size={24} />
            <Text style={styles.creatorName}>{item.creator.name}</Text>
            <Text style={styles.createTime}>{item.createTime}</Text>
          </View>
          <Pressable
            style={[
              styles.groupBuyButton,
              isFormed && styles.groupBuyButtonDisabled,
              hasJoined && styles.groupBuyButtonDisabled,
            ]}
            disabled={isFormed || hasJoined}
            onPress={(e) => { e.stopPropagation(); onJoin(item); }}
          >
            <Text
              style={[
                styles.groupBuyButtonText,
                isFormed && styles.groupBuyButtonTextDisabled,
                hasJoined && styles.groupBuyButtonTextDisabled,
              ]}
            >
              {isFormed ? '已成团' : hasJoined ? '已参团' : '参团'}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

// ---- Main Screen ----
export default function CarpoolScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('carpool');
  const { carpoolItems, joinCarpool, joinGroupBuy, addBrowseRecord } = useApp();

  // Track joined items locally
  const [joinedCarpools, setJoinedCarpools] = useState([]);
  const [joinedGroupBuys, setJoinedGroupBuys] = useState([]);

  const filteredItems = useMemo(() => {
    if (activeTab === 'carpool') {
      return carpoolItems.filter((item) => item.type === 'carpool');
    }
    return carpoolItems.filter((item) => item.type === 'groupbuy');
  }, [activeTab, carpoolItems]);

  const handleItemPress = (item) => {
    if (item.type === 'carpool') {
      addBrowseRecord({ id: `cp_${item.id}`, title: `${item.departure}→${item.destination}（${item.currentPassengers || 0}缺${Math.max(0, (item.seats || 4) - (item.currentPassengers || 0))}）`, type: 'carpool', cost: item.cost, time: '刚刚' });
    } else {
      addBrowseRecord({ id: `gb_${item.id}`, title: item.title, type: 'groupbuy', groupPrice: item.groupPrice, time: '刚刚' });
    }
    navigation.navigate('CarpoolDetail', { item });
  };

  const handlePublish = () => {
    navigation.navigate('MainTabs', { screen: 'Post', params: { type: 'carpool' } });
  };

  const handleJoinCarpool = (item) => {
    joinCarpool(item.id);
    setJoinedCarpools((prev) => [...prev, item.id]);
    Alert.alert('提示', '加入成功！');
  };

  const handleJoinGroupBuy = (item) => {
    joinGroupBuy(item.id);
    setJoinedGroupBuys((prev) => [...prev, item.id]);
    Alert.alert('提示', '参团成功！');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>拼车拼团</Text>
        <WebPressable style={styles.publishButton} onPress={handlePublish}>
          <Ionicons name="add-circle" size={24} color="#4A90D9" />
          <Text style={styles.publishText}>发布</Text>
        </WebPressable>
      </View>

      {/* Tab Toggle */}
      <View style={styles.tabWrapper}>
        <TabToggle activeTab={activeTab} onTabChange={setActiveTab} />
      </View>

      {/* List */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) =>
          item.type === 'carpool' ? (
            <CarpoolCard
              item={item}
              onPress={handleItemPress}
              onJoin={handleJoinCarpool}
              isFull={item.currentPassengers >= item.seats}
              hasJoined={joinedCarpools.includes(item.id)}
            />
          ) : (
            <GroupBuyCard
              item={item}
              onPress={handleItemPress}
              onJoin={handleJoinGroupBuy}
              isFormed={item.currentPeople >= item.minPeople}
              hasJoined={joinedGroupBuys.includes(item.id)}
            />
          )
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name={activeTab === 'carpool' ? 'car-outline' : 'bag-handle-outline'}
              size={48}
              color="#B2BEC3"
            />
            <Text style={styles.emptyText}>
              {activeTab === 'carpool' ? '暂无拼车信息' : '暂无拼团信息'}
            </Text>
          </View>
        }
      />

      {/* FAB */}
      <WebPressable
        style={styles.fab}
        onPress={handlePublish}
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
    paddingTop: 12,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
  },
  publishButton: {
    cursor: 'pointer',    flexDirection: 'row',
    alignItems: 'center',
  },
  publishText: {
    fontSize: 14,
    color: '#4A90D9',
    fontWeight: '600',
    marginLeft: 2,
  },

  // ---- Tab Toggle ----
  tabWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F0F2F5',
    borderRadius: 12,
    padding: 3,
  },
  tabButton: {
    cursor: 'pointer',    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabButtonActiveCarpool: {
    backgroundColor: '#4A90D9',
  },
  tabButtonActiveGroupBuy: {
    backgroundColor: '#FF8C42',
  },
  tabIcon: {
    marginRight: 6,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#636E72',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },

  // ---- List ----
  listContent: {
    paddingBottom: 100,
  },
  card: {
    marginBottom: 12,
  },

  // ---- Route Visualization ----
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  routePoint: {
    flex: 1,
    alignItems: 'center',
  },
  routeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 4,
  },
  routeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D3436',
    textAlign: 'center',
  },
  routeArrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 60,
    justifyContent: 'center',
  },
  routeLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E8E8EE',
  },

  // ---- Info Rows ----
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#636E72',
    marginLeft: 6,
  },
  deadlineText: {
    fontSize: 13,
    color: '#FF6B6B',
    marginLeft: 6,
  },

  // ---- Seats / Progress ----
  seatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  progressBarWrapper: {
    flex: 1,
    marginLeft: 8,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#E8E8EE',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#636E72',
    fontWeight: '500',
    marginLeft: 8,
    minWidth: 36,
    textAlign: 'right',
  },

  // ---- Cost ----
  costRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 10,
    backgroundColor: '#E8F8EC',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  costLabel: {
    fontSize: 12,
    color: '#6BCB77',
    marginRight: 4,
  },
  costValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#6BCB77',
  },
  costUnit: {
    fontSize: 12,
    color: '#6BCB77',
  },

  // ---- Description ----
  description: {
    fontSize: 13,
    color: '#636E72',
    lineHeight: 18,
    marginTop: 8,
  },

  // ---- Bottom Row ----
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  creatorName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#2D3436',
    marginLeft: 6,
  },
  createTime: {
    fontSize: 11,
    color: '#B2BEC3',
    marginLeft: 6,
  },

  // ---- Join Button ----
  joinButton: {
    cursor: 'pointer',    backgroundColor: '#4A90D9',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  joinButtonDisabled: {
    backgroundColor: '#B2BEC3',
  },
  joinButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  joinButtonTextDisabled: {
    color: '#FFFFFF',
  },

  // ---- Group Buy Button ----
  groupBuyButton: {
    cursor: 'pointer',    backgroundColor: '#FF8C42',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  groupBuyButtonDisabled: {
    backgroundColor: '#B2BEC3',
  },
  groupBuyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  groupBuyButtonTextDisabled: {
    color: '#FFFFFF',
  },

  // ---- Product Row (Group Buy) ----
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  productImagePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#FFF3E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  productInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },

  // ---- FAB ----
  fab: {
    cursor: 'pointer',    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4A90D9',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4A90D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },

  // ---- Empty State ----
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 14,
    color: '#B2BEC3',
    marginTop: 12,
  },
});
