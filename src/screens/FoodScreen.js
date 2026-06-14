import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { restaurants } from '../data/mockData';
import { Card } from '../components/Card';
import { Tag } from '../components/Tag';

const CATEGORIES = ['推荐', '中餐', '饮品', '小吃', '甜点', '西餐'];

const TAG_COLOR_MAP = {
  '人气推荐': 'red',
  '满减': 'green',
  '新店特惠': 'yellow',
};

function CategoryTab({ label, isActive, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.tabContainer, pressed && styles.tabContainerPressed]}
      onPress={onPress}
    >
      <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
        {label}
      </Text>
      {isActive && <View style={styles.tabIndicator} />}
    </Pressable>
  );
}

function RatingStars({ rating }) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  return (
    <View style={styles.ratingRow}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Ionicons
          key={i}
          name={i < fullStars ? 'star' : hasHalf && i === fullStars ? 'star-half' : 'star-outline'}
          size={14}
          color="#FFD93D"
        />
      ))}
      <Text style={styles.ratingNumber}>{rating}</Text>
    </View>
  );
}

function MenuPreview({ menu, restaurantId, onAddToCart }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.menuScroll}
    >
      {menu.map((item) => (
        <View key={item.id} style={styles.menuItem}>
          <Text style={styles.menuItemName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.menuItemBottom}>
            <Text style={styles.menuItemPrice}>¥{item.price}</Text>
            <Pressable
              style={({ pressed }) => [styles.menuAddButton, pressed && { opacity: 0.7 }]}
              onPress={() => onAddToCart(restaurantId, item)}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function RestaurantCard({ restaurant, onPress, onAddToCart }) {
  return (
    <Card style={styles.restaurantCard} onPress={() => onPress(restaurant)}>
      {/* Name */}
      <Text style={styles.restaurantName}>{restaurant.name}</Text>

      {/* Rating */}
      <RatingStars rating={restaurant.rating} />

      {/* Tags */}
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

      {/* Monthly sales */}
      <Text style={styles.monthlySales}>{restaurant.monthlySales}</Text>

      {/* Delivery info */}
      <View style={styles.deliveryRow}>
        <View style={styles.deliveryInfo}>
          <Ionicons name="time-outline" size={13} color="#636E72" />
          <Text style={styles.deliveryText}>{restaurant.deliveryTime}</Text>
        </View>
        <View style={styles.deliveryInfo}>
          <Ionicons name="bicycle-outline" size={13} color="#636E72" />
          <Text style={styles.deliveryText}>
            配送费 ¥{restaurant.deliveryFee}
          </Text>
        </View>
        <View style={styles.deliveryInfo}>
          <Ionicons name="cart-outline" size={13} color="#636E72" />
          <Text style={styles.deliveryText}>
            ¥{restaurant.minOrder}起送
          </Text>
        </View>
      </View>

      {/* Menu preview with add buttons */}
      <MenuPreview
        menu={restaurant.menu}
        restaurantId={restaurant.id}
        onAddToCart={onAddToCart}
      />
    </Card>
  );
}

export default function FoodScreen({ navigation }) {
  const {
    cartItems,
    addToCart,
    getCartCount,
    getCartTotal,
    placeOrder,
  } = useApp();

  const [activeCategory, setActiveCategory] = useState('推荐');

  const filteredRestaurants = useMemo(() => {
    if (activeCategory === '推荐') {
      return restaurants;
    }
    return restaurants.filter((r) => r.category === activeCategory);
  }, [activeCategory]);

  const cartCount = getCartCount();
  const cartTotal = getCartTotal();

  const handleRestaurantPress = (restaurant) => {
    navigation.navigate('RestaurantDetail', { restaurant });
  };

  const handleAddToCart = (restaurantId, menuItem) => {
    addToCart(restaurantId, menuItem);
  };

  const handleCartPress = () => {
    if (cartItems.length === 0) {
      Alert.alert('购物车', '购物车是空的');
      return;
    }
    const grouped = {};
    cartItems.forEach((ci) => {
      if (!grouped[ci.restaurantId]) grouped[ci.restaurantId] = [];
      grouped[ci.restaurantId].push(ci);
    });

    let message = '';
    for (const [rid, items] of Object.entries(grouped)) {
      const rest = restaurants.find((r) => r.id === rid);
      const restName = rest ? rest.name : '未知餐厅';
      message += `【${restName}】\n`;
      items.forEach((ci) => {
        message += `  ${ci.menuItem.name} x${ci.quantity}  ¥${(ci.menuItem.price * ci.quantity).toFixed(1)}\n`;
      });
      message += '\n';
    }
    message += `合计：¥${cartTotal.toFixed(2)}`;
    Alert.alert('购物车', message);
  };

  const handlePlaceOrder = () => {
    if (cartItems.length === 0) return;
    const total = cartTotal;
    const order = placeOrder();
    if (order) {
      Alert.alert('下单成功', `订单已提交！合计 ¥${total.toFixed(2)}，请等待商家确认。`, [
        { text: '好的', style: 'default' },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>校内点餐</Text>
        <Pressable
          style={({ pressed }) => [styles.cartButton, pressed && { opacity: 0.7 }]}
          onPress={handleCartPress}
        >
          <Ionicons name="cart-outline" size={24} color="#2D3436" />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>
                {cartCount > 99 ? '99+' : cartCount}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Category tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {CATEGORIES.map((cat) => (
            <CategoryTab
              key={cat}
              label={cat}
              isActive={activeCategory === cat}
              onPress={() => setActiveCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Restaurant list */}
      <FlatList
        data={filteredRestaurants}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          cartItems.length > 0 && styles.listContentWithBar,
        ]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <RestaurantCard
            restaurant={item}
            onPress={handleRestaurantPress}
            onAddToCart={handleAddToCart}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={48} color="#B2BEC3" />
            <Text style={styles.emptyText}>暂无相关餐厅</Text>
          </View>
        }
      />

      {/* Order summary bar */}
      {cartItems.length > 0 && (
        <View style={styles.orderBar}>
          <View style={styles.orderInfo}>
            <Text style={styles.orderTotalLabel}>合计</Text>
            <Text style={styles.orderTotalPrice}>
              <Text style={styles.orderSymbol}>¥</Text>
              {cartTotal.toFixed(1)}
            </Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.orderButton, pressed && { opacity: 0.8 }]}
            onPress={handlePlaceOrder}
          >
            <Text style={styles.orderButtonText}>去下单</Text>
          </Pressable>
        </View>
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
  cartButton: {
    position: 'relative',
    padding: 4,
    cursor: 'pointer',
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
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
  tabsContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
    marginBottom: 4,
  },
  tabsScroll: {
    paddingHorizontal: 16,
    gap: 20,
  },
  tabContainer: {
    alignItems: 'center',
    paddingBottom: 10,
    cursor: 'pointer',
  },
  tabContainerPressed: {
    opacity: 0.7,
  },
  tabText: {
    fontSize: 14,
    color: '#636E72',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#FF8C42',
    fontWeight: '700',
  },
  tabIndicator: {
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#FF8C42',
    marginTop: 4,
  },
  listContent: {
    paddingBottom: 20,
  },
  listContentWithBar: {
    paddingBottom: 80,
  },
  restaurantCard: {
    marginVertical: 4,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FF8C42',
    marginLeft: 4,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  monthlySales: {
    fontSize: 12,
    color: '#636E72',
    marginBottom: 8,
  },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 16,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deliveryText: {
    fontSize: 12,
    color: '#636E72',
    marginLeft: 3,
  },
  menuScroll: {
    gap: 12,
    paddingVertical: 4,
  },
  menuItem: {
    backgroundColor: '#FFF8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  menuItemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    width: '100%',
  },
  menuItemName: {
    fontSize: 12,
    color: '#2D3436',
    fontWeight: '500',
    marginBottom: 2,
  },
  menuItemPrice: {
    fontSize: 13,
    color: '#FF6B6B',
    fontWeight: '700',
  },
  menuAddButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FF8C42',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
  },
  orderBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  orderInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  orderTotalLabel: {
    fontSize: 14,
    color: '#636E72',
    marginRight: 4,
  },
  orderTotalPrice: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  orderSymbol: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  orderButton: {
    backgroundColor: '#FF8C42',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
    cursor: 'pointer',
  },
  orderButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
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
