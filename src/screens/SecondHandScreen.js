import React, { useState, useMemo, memo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { SearchBar } from '../components/SearchBar';
import { Avatar } from '../components/Avatar';
import { PriceTag } from '../components/PriceTag';

const CATEGORIES = ['全部', '书籍', '电子产品', '家具', '运动', '日用品', '其他'];

const CATEGORY_ICONS = {
  '书籍': 'book',
  '电子产品': 'laptop',
  '家具': 'home',
  '运动': 'fitness',
  '日用品': 'basket',
  '其他': 'apps',
};

const CATEGORY_COLORS = {
  '书籍': '#4A90D9',
  '电子产品': '#6C5CE7',
  '家具': '#FF8C42',
  '运动': '#6BCB77',
  '日用品': '#FF6B6B',
  '其他': '#636E72',
};

const CategoryPill = memo(function CategoryPill({ label, isActive, onPress }) {
  return (
    <Pressable
      style={[styles.categoryPill, isActive && styles.categoryPillActive]}
      onPress={onPress}
    >
      <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
});

const ItemCard = memo(function ItemCard({ item, onPress, isFavorited, onToggleFavorite }) {
  const iconBgColor = CATEGORY_COLORS[item.category] || '#636E72';
  const iconName = CATEGORY_ICONS[item.category] || 'cube';
  const liked = isFavorited(item.id);
  const displayLikes = liked ? item.likes + 1 : item.likes;
  const hasImages = item.images && item.images.length > 0;

  const handlePress = useCallback(() => {
    onPress(item);
  }, [onPress, item]);

  const handleToggleFavorite = useCallback((e) => {
    e.stopPropagation();
    onToggleFavorite(item.id);
  }, [onToggleFavorite, item.id]);

  return (
    <Pressable onPress={handlePress}>
      <View style={styles.itemCard}>
        {/* Image area - show real image if available, otherwise show category icon */}
        {hasImages ? (
          <View style={styles.imageContainer}>
            <Image
              source={typeof item.images[0] === 'string' ? { uri: item.images[0] } : item.images[0]}
              style={styles.itemImage}
              resizeMode="cover"
              onError={(e) => console.log('ItemCard image load error:', e.nativeEvent.error)}
            />
          </View>
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: iconBgColor + '20' }]}>
            <Ionicons name={iconName} size={36} color={iconBgColor} />
          </View>
        )}

        {/* Title */}
        <Text style={styles.itemTitle} numberOfLines={2}>
          {item.title}
        </Text>

        {/* Price */}
        <PriceTag price={item.price} originalPrice={item.originalPrice} size="small" />

        {/* Seller info */}
        <View style={styles.sellerRow}>
          <Avatar name={item.seller.name} size={20} />
          <Text style={styles.sellerName} numberOfLines={1}>
            {item.seller.name}
          </Text>
          <Text style={styles.sellerLocation} numberOfLines={1}>
            {item.location}
          </Text>
        </View>

        {/* Time and likes */}
        <View style={styles.bottomRow}>
          <Text style={styles.timeText}>{item.time}</Text>
          <Pressable
            style={styles.likeRow}
            onPress={handleToggleFavorite}
          >
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={14}
              color={liked ? '#FF6B6B' : '#B2BEC3'}
            />
            <Text style={[styles.likeCount, liked && styles.likeCountActive]}>
              {displayLikes}
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
});

export default function SecondHandScreen({ navigation }) {
  const { secondHandItems, toggleFavorite, isFavorited, addBrowseRecord } = useApp();
  const [activeCategory, setActiveCategory] = useState('全部');
  const [searchText, setSearchText] = useState('');

  const filteredItems = useMemo(() => {
    let items = secondHandItems;

    if (activeCategory !== '全部') {
      items = items.filter((item) => item.category === activeCategory);
    }

    if (searchText.trim()) {
      const keyword = searchText.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword)
      );
    }

    return items;
  }, [activeCategory, searchText, secondHandItems]);

  const handleItemPress = useCallback((item) => {
    addBrowseRecord({ id: `sh_${item.id}`, title: item.title, type: 'secondhand', price: item.price, time: '刚刚' });
    navigation.navigate('SecondHandDetail', { item });
  }, [addBrowseRecord, navigation]);

  const handlePublish = useCallback(() => {
    navigation.navigate('MainTabs', { screen: 'Post', params: { type: 'secondhand' } });
  }, [navigation]);

  const handleContactSeller = (item) => {
    const sellerName = item.seller?.name || '卖家';
    const sellerPhone = item.seller?.phone || item.contact || '暂无联系方式';
    const sellerCollege = item.seller?.college || '';
    Alert.alert(
      '联系卖家',
      `卖家：${sellerName}${sellerCollege ? '\n学院：' + sellerCollege : ''}\n联系方式：${sellerPhone}`,
      [
        { text: '取消', style: 'cancel' },
        { text: '复制联系方式', onPress: () => {} },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>二手转卖</Text>
        <Pressable style={styles.publishButton} onPress={handlePublish}>
          <Ionicons name="add-circle" size={24} color="#4A90D9" />
          <Text style={styles.publishText}>发布</Text>
        </Pressable>
      </View>

      {/* Search */}
      <SearchBar
        placeholder="搜索二手物品..."
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* Category filter */}
      <View style={styles.categoryContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORIES.map((cat) => (
            <CategoryPill
              key={cat}
              label={cat}
              isActive={activeCategory === cat}
              onPress={() => setActiveCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Item grid */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.rowWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            onPress={handleItemPress}
            isFavorited={isFavorited}
            onToggleFavorite={toggleFavorite}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={48} color="#B2BEC3" />
            <Text style={styles.emptyText}>暂无相关物品</Text>
          </View>
        }
      />

      {/* Floating action button */}
      <Pressable
        style={styles.fab}
        onPress={handlePublish}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </Pressable>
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  publishText: {
    fontSize: 14,
    color: '#4A90D9',
    fontWeight: '600',
    marginLeft: 2,
  },
  categoryContainer: {
    marginBottom: 8,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F0F2F5',
  },
  categoryPillActive: {
    backgroundColor: '#4A90D9',
  },
  categoryText: {
    fontSize: 13,
    color: '#636E72',
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 100,
  },
  rowWrapper: {
    paddingHorizontal: 8,
    justifyContent: 'space-between',
  },
  itemCard: {
    flex: 1,
    marginHorizontal: 8,
    marginBottom: 12,
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  imageContainer: {
    width: '100%',
    height: 100,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
    backgroundColor: '#F0F2F5',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: 100,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2D3436',
    lineHeight: 18,
    marginBottom: 4,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  sellerName: {
    fontSize: 11,
    color: '#636E72',
    marginLeft: 4,
    flex: 1,
  },
  sellerLocation: {
    fontSize: 10,
    color: '#B2BEC3',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    fontSize: 10,
    color: '#B2BEC3',
  },
  likeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeCount: {
    fontSize: 10,
    color: '#B2BEC3',
    marginLeft: 2,
  },
  likeCountActive: {
    color: '#FF6B6B',
  },
  fab: {
    position: 'absolute',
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
