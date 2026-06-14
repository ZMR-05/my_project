import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../../components/Avatar';
import { PriceTag } from '../../components/PriceTag';
import { useApp } from '../../context/AppContext';

// ---- Seat Indicator Component ----
function SeatIndicators({ total, filled }) {
  const seats = [];
  for (let i = 0; i < total; i++) {
    seats.push(
      <View
        key={i}
        style={[
          styles.seatCircle,
          i < filled ? styles.seatFilled : styles.seatEmpty,
        ]}
      />
    );
  }
  return (
    <View style={styles.seatRow}>
      {seats.map((seat, index) => (
        <View key={index} style={styles.seatWrapper}>
          {seat}
        </View>
      ))}
      <Text style={styles.seatText}>
        {filled}/{total} 已坐
      </Text>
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
        {current}/{total}人已参团
      </Text>
    </View>
  );
}

// ---- Carpool Detail Content ----
function CarpoolDetail({ item }) {
  const totalSeats = item.seats + item.currentPassengers;

  return (
    <View>
      {/* ---- Route Card ---- */}
      <View style={styles.routeCard}>
        <View style={styles.routePoint}>
          <View style={[styles.routeDot, { backgroundColor: '#4A90D9' }]} />
          <View style={styles.routeLine} />
        </View>
        <View style={styles.routeContent}>
          <View style={styles.routeInfo}>
            <Text style={styles.routeLabel}>出发地</Text>
            <Text style={styles.routeValue}>{item.departure}</Text>
          </View>
          <View style={styles.routeArrow}>
            <Ionicons name="chevron-down" size={20} color="#B2BEC3" />
          </View>
          <View style={styles.routeInfo}>
            <Text style={styles.routeLabel}>目的地</Text>
            <Text style={styles.routeValue}>{item.destination}</Text>
          </View>
        </View>
        <View style={styles.routePoint}>
          <View style={[styles.routeDot, { backgroundColor: '#FF6B6B' }]} />
          <View style={styles.routeLine} />
        </View>
      </View>

      {/* ---- Departure Time ---- */}
      <View style={styles.infoCard}>
        <Ionicons name="time-outline" size={20} color="#4A90D9" />
        <View style={styles.infoCardContent}>
          <Text style={styles.infoCardLabel}>出发时间</Text>
          <Text style={styles.infoCardValue}>{item.departureTime}</Text>
        </View>
      </View>

      {/* ---- Seats ---- */}
      <View style={styles.infoCard}>
        <Ionicons name="people-outline" size={20} color="#4A90D9" />
        <View style={styles.infoCardContent}>
          <Text style={styles.infoCardLabel}>剩余座位</Text>
          <SeatIndicators total={totalSeats} filled={item.currentPassengers} />
        </View>
      </View>

      {/* ---- Cost Per Person ---- */}
      <View style={styles.costCard}>
        <Text style={styles.costLabel}>人均费用</Text>
        <Text style={styles.costValue}>
          <Text style={styles.costSymbol}>¥</Text>
          {item.cost}
        </Text>
        <Text style={styles.costUnit}>/人</Text>
      </View>

      {/* ---- Creator Info ---- */}
      <View style={styles.creatorSection}>
        <Text style={styles.sectionTitle}>发起人</Text>
        <View style={styles.creatorRow}>
          <Avatar name={item.creator.name} size={40} />
          <Text style={styles.creatorName}>{item.creator.name}</Text>
        </View>
      </View>

      {/* ---- Description ---- */}
      <View style={styles.descriptionSection}>
        <Text style={styles.sectionTitle}>详细说明</Text>
        <Text style={styles.descriptionText}>{item.description}</Text>
      </View>
    </View>
  );
}

// ---- Group Buy Detail Content ----
function GroupBuyDetail({ item }) {
  return (
    <View>
      {/* ---- Product Image Placeholder ---- */}
      <View style={styles.productImagePlaceholder}>
        <Ionicons name="pricetag-outline" size={48} color="#FF8C42" />
      </View>

      {/* ---- Price ---- */}
      <View style={styles.priceSection}>
        <PriceTag price={item.groupPrice} originalPrice={item.originalPrice} size="large" />
      </View>

      {/* ---- Progress ---- */}
      <View style={styles.infoCard}>
        <Ionicons name="people-outline" size={20} color="#FF8C42" />
        <View style={styles.infoCardContent}>
          <Text style={styles.infoCardLabel}>成团进度</Text>
          <ProgressBar
            current={item.currentPeople}
            total={item.minPeople}
            color="#FF8C42"
          />
        </View>
      </View>

      {/* ---- Deadline ---- */}
      <View style={styles.infoCard}>
        <Ionicons name="alarm-outline" size={20} color="#FF6B6B" />
        <View style={styles.infoCardContent}>
          <Text style={styles.infoCardLabel}>截止时间</Text>
          <Text style={styles.infoCardValue}>{item.deadline}</Text>
        </View>
      </View>

      {/* ---- Creator Info ---- */}
      <View style={styles.creatorSection}>
        <Text style={styles.sectionTitle}>发起人</Text>
        <View style={styles.creatorRow}>
          <Avatar name={item.creator.name} size={40} />
          <Text style={styles.creatorName}>{item.creator.name}</Text>
        </View>
      </View>

      {/* ---- Description ---- */}
      <View style={styles.descriptionSection}>
        <Text style={styles.sectionTitle}>详细说明</Text>
        <Text style={styles.descriptionText}>{item.description}</Text>
      </View>
    </View>
  );
}

// ---- Main Screen ----
export default function CarpoolDetailScreen({ route, navigation }) {
  const { item } = route.params;
  const { carpoolItems, joinCarpool, joinGroupBuy } = useApp();
  const isCarpool = item.type === 'carpool';

  // Find the latest version of this item from context
  const currentItem = carpoolItems.find(i => i.id === item.id) || item;

  const handleAction = () => {
    if (isCarpool) {
      const remainingSeats = currentItem.seats - (currentItem.currentPassengers || 0);
      if (remainingSeats <= 0) {
        Alert.alert('提示', '座位已满，无法加入');
        return;
      }
      Alert.alert(
        '加入拼车',
        `确认加入拼车？\n出发地：${currentItem.departure}\n目的地：${currentItem.destination}\n费用：¥${currentItem.cost}/人`,
        [
          { text: '取消', style: 'cancel' },
          {
            text: '确认加入',
            onPress: () => {
              joinCarpool(currentItem.id);
              Alert.alert('成功', '已成功加入拼车！');
            },
          },
        ]
      );
    } else {
      Alert.alert(
        '立即参团',
        `确认参团？\n拼团价：¥${currentItem.groupPrice}\n原价：¥${currentItem.originalPrice}`,
        [
          { text: '取消', style: 'cancel' },
          {
            text: '确认参团',
            onPress: () => {
              joinGroupBuy(currentItem.id);
              Alert.alert('成功', '已成功参团！');
            },
          },
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* ---- Type Banner ---- */}
        <LinearGradient
          colors={isCarpool ? ['#4A90D9', '#6BB5E8'] : ['#FF8C42', '#FFB347']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.banner}
        >
          <View style={styles.bannerContent}>
            <Ionicons
              name={isCarpool ? 'car-outline' : 'bag-handle-outline'}
              size={24}
              color="#FFFFFF"
            />
            <Text style={styles.bannerText}>
              {isCarpool ? '拼车出行' : '拼团优惠'}
            </Text>
          </View>
        </LinearGradient>

        {/* ---- Title ---- */}
        <Text style={styles.title}>{currentItem.title}</Text>

        {/* ---- Detail Content ---- */}
        {isCarpool ? (
          <CarpoolDetail item={currentItem} />
        ) : (
          <GroupBuyDetail item={currentItem} />
        )}

        {/* Bottom spacing for button */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* ---- Bottom Action Button ---- */}
      <View style={styles.bottomBar}>
        <Pressable
          style={[
            styles.actionButton,
            isCarpool ? styles.carpoolButton : styles.groupBuyButton,
          ]}
          onPress={handleAction}
        >
          <Ionicons
            name={isCarpool ? 'car-outline' : 'bag-handle-outline'}
            size={20}
            color="#FFFFFF"
          />
          <Text style={styles.actionButtonText}>
            {isCarpool ? '加入拼车' : '立即参团'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },

  // ---- Banner ----
  banner: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // ---- Title ----
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
    lineHeight: 30,
    marginBottom: 16,
  },

  // ---- Route Card ----
  routeCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: 'rgba(0,0,0,0.06)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
  },
  routePoint: {
    alignItems: 'center',
    marginRight: 12,
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  routeLine: {
    width: 2,
    height: 40,
    backgroundColor: '#E8E8EE',
    marginTop: 4,
  },
  routeContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  routeInfo: {
    marginBottom: 8,
  },
  routeLabel: {
    fontSize: 12,
    color: '#B2BEC3',
    marginBottom: 2,
  },
  routeValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
  },
  routeArrow: {
    position: 'absolute',
    right: 0,
    top: '50%',
  },

  // ---- Info Card ----
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: 'rgba(0,0,0,0.06)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
  },
  infoCardContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoCardLabel: {
    fontSize: 12,
    color: '#B2BEC3',
    marginBottom: 4,
  },
  infoCardValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
  },

  // ---- Seat Indicators ----
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  seatWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
  },
  seatFilled: {
    backgroundColor: '#4A90D9',
    borderColor: '#4A90D9',
  },
  seatEmpty: {
    backgroundColor: '#E8E8EE',
    borderColor: '#B2BEC3',
  },
  seatText: {
    fontSize: 13,
    color: '#636E72',
    fontWeight: '500',
    marginLeft: 4,
  },

  // ---- Cost Card ----
  costCard: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#E8F8EC',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  costLabel: {
    fontSize: 14,
    color: '#6BCB77',
    marginRight: 8,
  },
  costValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#6BCB77',
  },
  costSymbol: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6BCB77',
  },
  costUnit: {
    fontSize: 14,
    color: '#6BCB77',
    marginLeft: 2,
  },

  // ---- Progress Bar ----
  progressBarContainer: {
    width: '100%',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#E8E8EE',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    color: '#636E72',
    fontWeight: '500',
  },

  // ---- Product Image Placeholder ----
  productImagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    backgroundColor: '#FFF3E8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  // ---- Price Section ----
  priceSection: {
    marginBottom: 16,
  },

  // ---- Section Title ----
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 10,
  },

  // ---- Creator Section ----
  creatorSection: {
    marginBottom: 16,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  creatorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
  },

  // ---- Description Section ----
  descriptionSection: {
    marginBottom: 16,
  },
  descriptionText: {
    fontSize: 14,
    color: '#636E72',
    lineHeight: 22,
  },

  // ---- Bottom Spacing ----
  bottomSpacing: {
    height: 90,
  },

  // ---- Bottom Bar ----
  bottomBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E8E8EE',
  },
  actionButton: {
    cursor: 'pointer',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  carpoolButton: {
    backgroundColor: '#4A90D9',
  },
  groupBuyButton: {
    backgroundColor: '#FF8C42',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
