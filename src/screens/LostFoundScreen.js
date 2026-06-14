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

const CATEGORIES = ['全部', '证件', '电子产品', '书籍', '日用品', '其他'];

export default function LostFoundScreen({ navigation }) {
  const { lostFoundItems, resolveLostFound, user, addBrowseRecord } = useApp();
  const [activeType, setActiveType] = useState('lost'); // 'lost' | 'found'
  const [activeCategory, setActiveCategory] = useState('全部');

  const filteredItems = useMemo(() => {
    return lostFoundItems.filter((item) => {
      const typeMatch = item.type === activeType;
      const catMatch =
        activeCategory === '全部' || item.category === activeCategory;
      return typeMatch && catMatch;
    });
  }, [activeType, activeCategory, lostFoundItems]);

  const handleResolve = (item) => {
    Alert.alert('确认标记', `确定要将"${item.title}"标记为已解决吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        onPress: () => {
          resolveLostFound(item.id);
          Alert.alert('标记成功', '该物品已标记为已解决。');
        },
      },
    ]);
  };

  const renderToggleTabs = () => (
    <View style={styles.toggleContainer}>
      <Pressable
        style={[
          styles.toggleTab,
          activeType === 'lost' && styles.toggleTabLostActive,
        ]}
        onPress={() => setActiveType('lost')}
      >
        <Ionicons
          name="search-outline"
          size={16}
          color={activeType === 'lost' ? '#FF6B6B' : '#636E72'}
        />
        <Text
          style={[
            styles.toggleTabText,
            activeType === 'lost' && styles.toggleTabTextLostActive,
          ]}
        >
          我丢了
        </Text>
      </Pressable>
      <Pressable
        style={[
          styles.toggleTab,
          activeType === 'found' && styles.toggleTabFoundActive,
        ]}
        onPress={() => setActiveType('found')}
      >
        <Ionicons
          name="hand-left-outline"
          size={16}
          color={activeType === 'found' ? '#6BCB77' : '#636E72'}
        />
        <Text
          style={[
            styles.toggleTabText,
            activeType === 'found' && styles.toggleTabTextFoundActive,
          ]}
        >
          我捡到了
        </Text>
      </Pressable>
    </View>
  );

  const renderCategoryFilter = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoryContainer}
    >
      {CATEGORIES.map((cat) => {
        const isActive = activeCategory === cat;
        const isLost = activeType === 'lost';
        return (
          <Pressable
            key={cat}
            style={[
              styles.categoryPill,
              isActive &&
                (isLost ? styles.categoryPillLostActive : styles.categoryPillFoundActive),
            ]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text
              style={[
                styles.categoryPillText,
                isActive &&
                  (isLost
                    ? styles.categoryPillTextLostActive
                    : styles.categoryPillTextFoundActive),
              ]}
            >
              {cat}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  const renderItemCard = ({ item }) => {
    const isLost = item.type === 'lost';
    const isOwner = item.reporter?.name === user.name;

    return (
      <Pressable
        onPress={() => {
          addBrowseRecord({ id: `lf_${item.id}`, title: `${item.title}（${item.location}）`, type: 'lostfound', time: '刚刚' });
          navigation.navigate('LostFoundDetail', { item });
        }}
      >
        <View style={[styles.card, { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 }]}>
          {/* Top row: type badge + resolved badge */}
          <View style={styles.cardTopRow}>
            <View
              style={[
                styles.typeBadge,
                isLost ? styles.typeBadgeLost : styles.typeBadgeFound,
              ]}
            >
              <Text
                style={[
                  styles.typeBadgeText,
                  isLost ? styles.typeBadgeTextLost : styles.typeBadgeTextFound,
                ]}
              >
                {isLost ? '寻物' : '招领'}
              </Text>
            </View>
            <View style={styles.cardTopRight}>
              <View style={styles.categoryTag}>
                <Text style={styles.categoryTagText}>{item.category}</Text>
              </View>
              {item.resolved && (
                <View style={styles.resolvedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#6BCB77" />
                  <Text style={styles.resolvedText}>已解决</Text>
                </View>
              )}
            </View>
          </View>

          {/* Title */}
          <Text style={styles.itemTitle} numberOfLines={1}>
            {item.title}
          </Text>

          {/* Location */}
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} color="#636E72" />
            <Text style={styles.infoText}>{item.location}</Text>
          </View>

          {/* Date */}
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} color="#636E72" />
            <Text style={styles.infoText}>{item.date}</Text>
          </View>

          {/* Description */}
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Bottom row: reporter + resolve button / contact */}
          <View style={styles.cardBottomRow}>
            <View style={styles.reporterInfo}>
              <Avatar name={item.reporter?.name || '匿名'} size={28} />
              <Text style={styles.reporterName}>{item.reporter?.name || '匿名'}</Text>
            </View>
            {isOwner && !item.resolved ? (
              <Pressable
                style={styles.resolveButton}
                onPress={(e) => { e.stopPropagation(); handleResolve(item); }}
              >
                <Ionicons name="checkmark-done-outline" size={16} color="#FFFFFF" />
                <Text style={styles.resolveButtonText}>标记已解决</Text>
              </Pressable>
            ) : (
              <View style={styles.contactInfo}>
                <Ionicons name="chatbubble-outline" size={14} color="#4A90D9" />
                <Text style={styles.contactText}>{item.contact}</Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>失物招领</Text>
        <WebPressable
          style={styles.headerButton}
          onPress={() => navigation.navigate('MainTabs', { screen: 'Post', params: { type: 'lostfound' } })}
        >
          <Text style={styles.headerButtonText}>发布</Text>
        </WebPressable>
      </View>

      {/* Toggle Tabs */}
      {renderToggleTabs()}

      {/* Category Filter */}
      {renderCategoryFilter()}

      {/* Item List */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItemCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="help-circle-outline" size={48} color="#C0C0C0" />
            <Text style={styles.emptyText}>暂无相关物品</Text>
          </View>
        }
      />

      {/* FAB */}
      <WebPressable
        style={[
          styles.fab,
          activeType === 'lost' ? styles.fabLost : styles.fabFound,
        ]}
        onPress={() => navigation.navigate('MainTabs', { screen: 'Post', params: { type: 'lostfound' } })}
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
    paddingHorizontal: 16,
    paddingVertical: 7,
    backgroundColor: '#FF6B6B',
    borderRadius: 20,
  },
  headerButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  toggleContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
    padding: 3,
    marginBottom: 12,
  },
  toggleTab: {
    cursor: 'pointer',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  toggleTabLostActive: {
    backgroundColor: '#FFF0F0',
  },
  toggleTabFoundActive: {
    backgroundColor: '#E8F8EC',
  },
  toggleTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#636E72',
    marginLeft: 4,
  },
  toggleTabTextLostActive: {
    color: '#FF6B6B',
  },
  toggleTabTextFoundActive: {
    color: '#6BCB77',
  },
  categoryContainer: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  categoryPill: {
    cursor: 'pointer',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E8E8EE',
  },
  categoryPillLostActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  categoryPillFoundActive: {
    backgroundColor: '#6BCB77',
    borderColor: '#6BCB77',
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#636E72',
  },
  categoryPillTextLostActive: {
    color: '#FFFFFF',
  },
  categoryPillTextFoundActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingBottom: 100,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  typeBadgeLost: {
    backgroundColor: '#FFF0F0',
  },
  typeBadgeFound: {
    backgroundColor: '#E8F8EC',
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  typeBadgeTextLost: {
    color: '#FF6B6B',
  },
  typeBadgeTextFound: {
    color: '#6BCB77',
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: '#EBF5FF',
    marginRight: 8,
  },
  categoryTagText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#4A90D9',
  },
  resolvedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: '#E8F8EC',
  },
  resolvedText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6BCB77',
    marginLeft: 2,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#636E72',
    marginLeft: 6,
  },
  description: {
    fontSize: 13,
    color: '#636E72',
    lineHeight: 18,
    marginTop: 4,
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
  reporterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reporterName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D3436',
    marginLeft: 8,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactText: {
    fontSize: 12,
    color: '#4A90D9',
    marginLeft: 4,
  },
  resolveButton: {
    cursor: 'pointer',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#6BCB77',
    borderRadius: 18,
  },
  resolveButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 4,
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
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fabLost: {
    backgroundColor: '#FF6B6B',
  },
  fabFound: {
    backgroundColor: '#6BCB77',
  },
});
