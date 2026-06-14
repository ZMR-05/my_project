import React, { useState, useCallback, memo } from 'react';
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
import { useApp } from '../context/AppContext';

const STATUS_CONFIG = {
  pending: { label: '待处理', color: '#FF8C42', bgColor: '#FFF3E6', icon: 'time-outline' },
  processing: { label: '进行中', color: '#4A90D9', bgColor: '#EBF2FA', icon: 'restaurant-outline' },
  completed: { label: '已完成', color: '#6BCB77', bgColor: '#E8F5E9', icon: 'checkmark-circle-outline' },
  cancelled: { label: '已取消', color: '#B2BEC3', bgColor: '#F0F0F0', icon: 'close-circle-outline' },
};

const OrderItem = memo(function OrderItem({ order, onPress, onCancel }) {
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const itemCount = order.items ? order.items.reduce((sum, i) => sum + i.quantity, 0) : 0;

  return (
    <Pressable style={styles.orderCard} onPress={() => onPress(order)}>
      {/* Header */}
      <View style={styles.orderHeader}>
        <View style={[styles.statusBadge, { backgroundColor: status.bgColor }]}>
          <Ionicons name={status.icon} size={14} color={status.color} />
          <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
        </View>
        <Text style={styles.orderTime}>{order.time}</Text>
      </View>

      {/* Items */}
      <View style={styles.itemsContainer}>
        {order.items && order.items.slice(0, 2).map((item, index) => (
          <View key={index} style={styles.itemRow}>
            <Text style={styles.itemQuantity}>x{item.quantity}</Text>
            <Text style={styles.itemName} numberOfLines={1}>{item.menuItem.name}</Text>
            <Text style={styles.itemPrice}>¥{(item.menuItem.price * item.quantity).toFixed(2)}</Text>
          </View>
        ))}
        {order.items && order.items.length > 2 && (
          <Text style={styles.moreItems}>+{order.items.length - 2} 项商品</Text>
        )}
      </View>

      {/* Footer */}
      <View style={styles.orderFooter}>
        <Text style={styles.itemCount}>共 {itemCount} 件商品</Text>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>合计</Text>
          <Text style={styles.totalPrice}>¥{order.total.toFixed(2)}</Text>
        </View>
      </View>

      {/* Actions */}
      {order.status === 'pending' && (
        <View style={styles.actionRow}>
          <Pressable style={styles.cancelButton} onPress={() => onCancel(order.id)}>
            <Text style={styles.cancelButtonText}>取消订单</Text>
          </Pressable>
        </View>
      )}
    </Pressable>
  );
});

export default function OrdersScreen({ navigation }) {
  const { orders, setOrders } = useApp();
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredOrders = React.useMemo(() => {
    if (activeFilter === 'all') return orders;
    return orders.filter(order => order.status === activeFilter);
  }, [orders, activeFilter]);

  const handleOrderPress = useCallback((order) => {
    const itemList = order.items ? order.items.map(i => `${i.menuItem.name} x${i.quantity}`).join('\n') : '无商品信息';
    Alert.alert(
      `订单详情 #${order.id.slice(-6)}`,
      `状态: ${STATUS_CONFIG[order.status]?.label || order.status}\n时间: ${order.time}\n\n商品:\n${itemList}\n\n合计: ¥${order.total.toFixed(2)}`,
      [{ text: '确定', style: 'cancel' }]
    );
  }, []);

  const handleCancelOrder = useCallback((orderId) => {
    Alert.alert(
      '取消订单',
      '确定要取消这个订单吗？',
      [
        { text: '再想想', style: 'cancel' },
        {
          text: '确定取消',
          style: 'destructive',
          onPress: () => {
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
          },
        },
      ]
    );
  }, [setOrders]);

  const filters = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待处理' },
    { key: 'processing', label: '进行中' },
    { key: 'completed', label: '已完成' },
    { key: 'cancelled', label: '已取消' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#2D3436" />
        </Pressable>
        <Text style={styles.headerTitle}>我的订单</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          keyExtractor={item => item.key}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.filterTab, activeFilter === item.key && styles.filterTabActive]}
              onPress={() => setActiveFilter(item.key)}
            >
              <Text style={[styles.filterText, activeFilter === item.key && styles.filterTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          )}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Order List */}
      {filteredOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={64} color="#E8E8EE" />
          <Text style={styles.emptyTitle}>暂无订单</Text>
          <Text style={styles.emptySubtitle}>去校内点餐下单吧</Text>
          <Pressable style={styles.goOrderButton} onPress={() => navigation.navigate('Food')}>
            <Text style={styles.goOrderButtonText}>去点餐</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <OrderItem
              order={item}
              onPress={handleOrderPress}
              onCancel={handleCancelOrder}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F5',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F8F9FE',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  placeholder: {
    width: 40,
  },
  filterContainer: {
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F5',
  },
  filterList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#F5F6FA',
    marginRight: 8,
  },
  filterTabActive: {
    backgroundColor: '#4A90D9',
  },
  filterText: {
    fontSize: 13,
    color: '#8B92A8',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 5,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  orderTime: {
    fontSize: 12,
    color: '#C0C5D0',
    fontWeight: '500',
  },
  itemsContainer: {
    borderTopWidth: 0.5,
    borderTopColor: '#F5F6FA',
    borderBottomWidth: 0.5,
    borderBottomColor: '#F5F6FA',
    paddingVertical: 14,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  itemQuantity: {
    width: 36,
    fontSize: 13,
    color: '#8B92A8',
    fontWeight: '600',
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    color: '#2D3436',
    fontWeight: '500',
  },
  itemPrice: {
    fontSize: 14,
    color: '#1A1A2E',
    fontWeight: '700',
  },
  moreItems: {
    fontSize: 12,
    color: '#C0C5D0',
    marginTop: 6,
    fontWeight: '500',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
  },
  itemCount: {
    fontSize: 12,
    color: '#8B92A8',
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  totalLabel: {
    fontSize: 13,
    color: '#8B92A8',
    fontWeight: '500',
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FF6B6B',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 0.5,
    borderTopColor: '#F5F6FA',
  },
  cancelButton: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0F0F5',
  },
  cancelButtonText: {
    fontSize: 13,
    color: '#8B92A8',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#C0C5D0',
    marginTop: 8,
    marginBottom: 28,
    fontWeight: '500',
  },
  goOrderButton: {
    backgroundColor: '#4A90D9',
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 24,
    shadowColor: '#4A90D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  goOrderButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
