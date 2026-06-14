import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tag } from '../../components/Tag';
import { SectionHeader } from '../../components/SectionHeader';
import { useApp } from '../../context/AppContext';

const TAG_COLOR_MAP = {
  '人气推荐': 'red',
  '满减': 'green',
  '新店特惠': 'yellow',
};

const MENU_COLORS = ['#FF6B6B', '#4A90D9', '#6BCB77', '#FFD93D', '#6C5CE7', '#FF8C42'];

function RatingStars({ rating }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  return (
    <View style={styles.ratingRow}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Ionicons
          key={i}
          name={i < fullStars ? 'star' : hasHalf && i === fullStars ? 'star-half' : 'star-outline'}
          size={16}
          color="#FFD93D"
        />
      ))}
      <Text style={styles.ratingNumber}>{rating}</Text>
    </View>
  );
}

function MenuItemCard({ item, onAdd }) {
  const colorIndex = item.id.charCodeAt(item.id.length - 1) % MENU_COLORS.length;
  const bgColor = MENU_COLORS[colorIndex];

  return (
    <View style={styles.menuItemCard}>
      {/* Image placeholder */}
      <View style={[styles.menuItemImage, { backgroundColor: bgColor + '20' }]}>
        <Ionicons name="restaurant" size={20} color={bgColor} />
      </View>

      {/* Info */}
      <View style={styles.menuItemInfo}>
        <Text style={styles.menuItemName}>{item.name}</Text>
        <Text style={styles.menuItemDesc} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={styles.menuItemPrice}>
          <Text style={styles.menuItemPriceSymbol}>¥</Text>
          {item.price}
        </Text>
      </View>

      {/* Add button */}
      <Pressable style={styles.addButton} onPress={() => onAdd(item)}>
        <Ionicons name="add" size={20} color="#FF8C42" />
      </Pressable>
    </View>
  );
}

export default function RestaurantDetailScreen({ route, navigation }) {
  const { restaurant } = route.params;
  const { addToCart, getCartCount, getCartTotal, placeOrder, addresses, defaultAddressId } = useApp();

  const defaultAddress = addresses.find((addr) => addr.id === defaultAddressId);
  const [selectedAddress, setSelectedAddress] = useState(defaultAddress || null);

  const cartCount = getCartCount();
  const totalPrice = getCartTotal();

  const handleAddItem = (menuItem) => {
    addToCart(restaurant.id, menuItem);
  };

  const handleCheckout = () => {
    if (cartCount === 0) return;
    if (!selectedAddress) {
      Alert.alert('提示', '请先选择收货地址', [
        { text: '取消', style: 'cancel' },
        {
          text: '去选择',
          onPress: () =>
            navigation.navigate('Address', {
              onSelect: (addr) => setSelectedAddress(addr),
            }),
        },
      ]);
      return;
    }
    Alert.alert(
      '确认下单',
      `收货地址：${selectedAddress.detail}\n共 ${cartCount} 件商品，合计 ¥${totalPrice.toFixed(2)}，确认下单？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          onPress: () => {
            const order = placeOrder();
            if (order) {
              Alert.alert('下单成功', `订单已提交！合计 ¥${order.total.toFixed(2)}`);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Restaurant header */}
        <View style={styles.headerSection}>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <RatingStars rating={restaurant.rating} />
          <Text style={styles.monthlySales}>{restaurant.monthlySales}</Text>
          {restaurant.tags.length > 0 && (
            <View style={styles.tagsRow}>
              {restaurant.tags.map((tag) => (
                <Tag
                  key={tag}
                  text={tag}
                  color={TAG_COLOR_MAP[tag] || 'blue'}
                />
              ))}
            </View>
          )}
        </View>

        {/* Delivery info row */}
        <View style={styles.deliveryRow}>
          <View style={styles.deliveryInfo}>
            <Ionicons name="time-outline" size={14} color="#636E72" />
            <Text style={styles.deliveryText}>{restaurant.deliveryTime}</Text>
          </View>
          <View style={styles.deliveryInfo}>
            <Ionicons name="bicycle-outline" size={14} color="#636E72" />
            <Text style={styles.deliveryText}>配送费 ¥{restaurant.deliveryFee}</Text>
          </View>
          <View style={styles.deliveryInfo}>
            <Ionicons name="cart-outline" size={14} color="#636E72" />
            <Text style={styles.deliveryText}>¥{restaurant.minOrder}起送</Text>
          </View>
        </View>

        {/* Address selector */}
        <Pressable
          style={styles.addressSelector}
          onPress={() =>
            navigation.navigate('Address', {
              onSelect: (addr) => setSelectedAddress(addr),
            })
          }
        >
          <Ionicons name="location-outline" size={16} color="#636E72" />
          <Text style={styles.addressText} numberOfLines={1}>
            {selectedAddress
              ? `${selectedAddress.name} ${selectedAddress.phone} ${selectedAddress.detail}`
              : '请选择收货地址'}
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#B2BEC3" />
        </Pressable>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Menu section */}
        <SectionHeader title="菜单" />
        <View style={styles.menuList}>
          {restaurant.menu.map((item) => (
            <MenuItemCard key={item.id} item={item} onAdd={handleAddItem} />
          ))}
        </View>

        {/* Bottom spacing for fixed bar */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        {/* Cart icon with count */}
        <Pressable style={styles.cartIconWrapper}>
          <View style={styles.cartIconBg}>
            <Ionicons name="cart" size={22} color="#FFFFFF" />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </View>
        </Pressable>

        {/* Total price */}
        <View style={styles.totalSection}>
          <Text style={styles.totalLabel}>合计</Text>
          <Text style={styles.totalPrice}>
            <Text style={styles.totalSymbol}>¥</Text>
            {totalPrice.toFixed(1)}
          </Text>
        </View>

        {/* Checkout button */}
        <Pressable
          style={[
            styles.checkoutButton,
            cartCount === 0 && styles.checkoutButtonDisabled,
          ]}
          disabled={cartCount === 0}
          onPress={handleCheckout}
        >
          <Text style={styles.checkoutButtonText}>去结算</Text>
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
  scrollContent: {
    paddingBottom: 0,
  },
  headerSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  restaurantName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF8C42',
    marginLeft: 4,
  },
  monthlySales: {
    fontSize: 13,
    color: '#636E72',
    marginBottom: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 20,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveryText: {
    fontSize: 13,
    color: '#636E72',
    marginLeft: 4,
  },
  divider: {
    height: 8,
    backgroundColor: '#F0F2F5',
  },
  menuList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  menuItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
  },
  menuItemImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 2,
  },
  menuItemDesc: {
    fontSize: 12,
    color: '#636E72',
    marginBottom: 4,
  },
  menuItemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  menuItemPriceSymbol: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FF8C42',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    cursor: 'pointer',
  },
  addressSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    cursor: 'pointer',
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    color: '#2D3436',
  },
  bottomSpacer: {
    height: 80,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  cartIconWrapper: {
    marginRight: 12,
    cursor: 'pointer',
  },
  cartIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2D3436',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  totalSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  totalLabel: {
    fontSize: 14,
    color: '#636E72',
    marginRight: 4,
  },
  totalPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  totalSymbol: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  checkoutButton: {
    backgroundColor: '#FF8C42',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
    cursor: 'pointer',
  },
  checkoutButtonDisabled: {
    backgroundColor: '#CCC',
  },
  checkoutButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
