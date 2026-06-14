import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Dimensions,
  Alert,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { SearchBar } from '../components/SearchBar';
import { Card } from '../components/Card';
import { Tag } from '../components/Tag';
import { SectionHeader } from '../components/SectionHeader';
import { campusNews, secondHandItems } from '../data/mockData';
import { useApp } from '../context/AppContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ---- Quick Access Grid Config with route mapping ----
const QUICK_ACCESS_ITEMS = [
  { label: '二手转卖', icon: 'cart-outline', color: '#FF6B6B', route: 'SecondHand' },
  { label: '校内点餐', icon: 'restaurant-outline', color: '#FF8C42', route: 'Food' },
  { label: '快递代拿', icon: 'cube-outline', color: '#4A90D9', route: 'Express' },
  { label: '失物招领', icon: 'search-outline', color: '#9B59B6', route: 'LostFound' },
  { label: '校园交友', icon: 'people-outline', color: '#E91E63', route: 'Social' },
  { label: '拼车拼团', icon: 'car-outline', color: '#6BCB77', route: 'Carpool' },
  { label: '兼职信息', icon: 'briefcase-outline', color: '#FFD93D', route: 'Job' },
  { label: '校园资讯', icon: 'newspaper-outline', color: '#00BCD4', route: 'NewsDetail' },
];

// ---- Banner Data ----
const BANNERS = [
  {
    id: '1',
    title: '校园歌手大赛火热报名中',
    subtitle: '展示你的歌喉，赢取丰厚奖品',
    description: '一年一度的校园歌手大赛正式开始报名！初赛时间：6月20日，决赛时间：6月28日。报名截止日期：6月15日。',
    gradient: ['#FF6B6B', '#FF8E53'],
  },
  {
    id: '2',
    title: '期末复习资料合集',
    subtitle: '学长学姐精心整理，助你高分通过',
    description: '涵盖高等数学、线性代数、大学物理、英语四六级等科目，历年真题+学霸笔记，限时免费下载。',
    gradient: ['#4A90D9', '#7EC8E3'],
  },
  {
    id: '3',
    title: '暑期社会实践招募',
    subtitle: '走出校园，锻炼自我，报名即日开始',
    description: '多个实践团队等你加入，包括支教、调研、志愿服务等方向，表现优秀者可获得学分奖励。',
    gradient: ['#6BCB77', '#4CAF50'],
  },
];

// ---- Category tag color mapping ----
const CATEGORY_TAG_COLOR = {
  '通知公告': 'red',
  '校园活动': 'green',
  '学术讲座': 'purple',
};

// ---- Format today's date ----
function getTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const weekDay = weekDays[now.getDay()];
  return `${year}年${month}月${day}日 星期${weekDay}`;
}

export default function HomeScreen({ navigation }) {
  const todayDate = useMemo(() => getTodayDate(), []);
  const [searchQuery, setSearchQuery] = useState('');
  const { getUnreadCount } = useApp();

  // ---- Search Handler ----
  const handleSearch = (query) => {
    if (!query.trim()) return;
    
    // Search in second hand items
    const matchedSecondHand = secondHandItems.filter(item => 
      item.title.includes(query) || item.description.includes(query)
    );
    
    // Search in campus news
    const matchedNews = campusNews.filter(news => 
      news.title.includes(query) || news.content.includes(query)
    );
    
    if (matchedSecondHand.length > 0) {
      navigation.navigate('SecondHand');
    } else if (matchedNews.length > 0) {
      navigation.navigate('NewsDetail', { newsItem: matchedNews[0] });
    } else {
      Alert.alert('搜索结果', `未找到与 "${query}" 相关的内容`, [
        { text: '确定', style: 'cancel' },
      ]);
    }
  };

  const unreadCount = getUnreadCount();

  const newsList = campusNews.slice(0, 3);
  const hotSecondHand = secondHandItems.slice(0, 2);

  // ---- Quick Access Press Handler ----
  const handleQuickAccessPress = (item) => {
    if (item.route === 'NewsDetail') {
      // 校园资讯 -> navigate to NewsDetail with first news item
      if (campusNews.length > 0) {
        navigation.navigate('NewsDetail', { newsItem: campusNews[0] });
      }
    } else {
      navigation.navigate(item.route);
    }
  };

  // ---- Banner Press Handler ----
  const handleBannerPress = (banner) => {
    Alert.alert(banner.title, banner.description, [
      { text: '知道了', style: 'cancel' },
    ]);
  };

  // ---- Notification Bell Press Handler ----
  const handleNotificationPress = () => {
    navigation.navigate('MainTabs', { screen: 'Messages' });
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      bounces={true}
    >
      {/* ---- Top Greeting Section ---- */}
      <View style={styles.topSection}>
        <View style={styles.greetingRow}>
          <View style={styles.greetingLeft}>
            <Text style={styles.greetingText}>Hi, 校园达人 👋</Text>
            <Text style={styles.dateText}>{todayDate}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.notificationBtn, pressed && { opacity: 0.7 }]}
            onPress={handleNotificationPress}
          >
            <Ionicons name="notifications-outline" size={24} color="#2D3436" />
            {unreadCount > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      {/* ---- Search Bar ---- */}
      <SearchBar
        placeholder="搜索二手、美食、活动..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        onSubmit={handleSearch}
      />

      {/* ---- Quick Access Grid ---- */}
      <View style={styles.quickAccessGrid}>
        {QUICK_ACCESS_ITEMS.map((item, index) => (
          <Pressable
            key={index}
            style={({ pressed }) => [styles.quickAccessItem, pressed && { opacity: 0.7 }]}
            onPress={() => handleQuickAccessPress(item)}
          >
            <View
              style={[
                styles.quickAccessIconBox,
                { backgroundColor: item.color + '15' },
              ]}
            >
              <Ionicons name={item.icon} size={26} color={item.color} />
            </View>
            <Text style={styles.quickAccessLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* ---- Banner Section ---- */}
      <View style={styles.bannerContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerateRate="fast"
          snapToInterval={SCREEN_WIDTH - 48}
          contentContainerStyle={styles.bannerScrollContent}
        >
          {BANNERS.map((banner) => (
            <Pressable
              key={banner.id}
              style={({ pressed }) => [styles.bannerCard, pressed && { opacity: 0.7 }]}
              onPress={() => handleBannerPress(banner)}
            >
              <LinearGradient
                colors={banner.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.bannerGradient}
              >
                <Text style={styles.bannerTitle}>{banner.title}</Text>
                <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
                <View style={styles.bannerAction}>
                  <Text style={styles.bannerActionText}>了解更多</Text>
                  <Ionicons name="chevron-forward" size={14} color="#FFFFFF" />
                </View>
              </LinearGradient>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* ---- Campus News Section ---- */}
      <SectionHeader
        title="校园资讯"
        actionText="查看更多"
        onActionPress={() => {
          if (campusNews.length > 0) {
            navigation.navigate('NewsDetail', { newsItem: campusNews[0] });
          } else {
            Alert.alert('校园资讯', '暂无资讯内容');
          }
        }}
      />
      {newsList.map((news) => (
        <Card
          key={news.id}
          onPress={() =>
            navigation.navigate('NewsDetail', { newsItem: news })
          }
          style={styles.newsCard}
        >
          <View style={styles.newsHeader}>
            <Tag
              text={news.category}
              color={CATEGORY_TAG_COLOR[news.category] || 'blue'}
            />
            {news.isTop && (
              <View style={styles.topBadge}>
                <Text style={styles.topBadgeText}>置顶</Text>
              </View>
            )}
          </View>
          <Text style={styles.newsTitle} numberOfLines={2}>
            {news.title}
          </Text>
          <View style={styles.newsFooter}>
            <Text style={styles.newsDate}>{news.date}</Text>
            <View style={styles.newsViews}>
              <Ionicons name="eye-outline" size={14} color="#B2BEC3" />
              <Text style={styles.newsViewsText}>{news.views}</Text>
            </View>
          </View>
        </Card>
      ))}

      {/* ---- Hot Second-hand Section ---- */}
      <SectionHeader
        title="热门二手"
        actionText="查看更多"
        onActionPress={() => navigation.navigate('SecondHand')}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.secondHandScrollContent}
      >
        {hotSecondHand.map((item) => {
          const hasImages = item.images && item.images.length > 0;
          return (
            <Card
              key={item.id}
              onPress={() =>
                navigation.navigate('SecondHandDetail', { item: item })
              }
              style={styles.secondHandCard}
            >
              {/* Image area - show real image if available, otherwise show placeholder */}
              {hasImages ? (
                <View style={styles.secondHandImageContainer}>
                  <Image
                    source={{ uri: item.images[0] }}
                    style={styles.secondHandImageActual}
                    resizeMode="cover"
                    onError={(e) => console.log('Home image load error:', e.nativeEvent.error)}
                  />
                </View>
              ) : (
                <View style={styles.secondHandImage}>
                  <Ionicons name="image-outline" size={32} color="#C0C0C0" />
                </View>
              )}
              <Text style={styles.secondHandTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={styles.secondHandPriceRow}>
                <Text style={styles.secondHandPrice}>
                  ¥{item.price}
                </Text>
                <Text style={styles.secondHandOriginalPrice}>
                  ¥{item.originalPrice}
                </Text>
              </View>
              <View style={styles.secondHandSellerRow}>
                <Text style={styles.secondHandSeller}>{item.seller.name}</Text>
                <Text style={styles.secondHandTime}>{item.time}</Text>
              </View>
            </Card>
          );
        })}
      </ScrollView>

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

  // ---- Top Section ----
  topSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4,
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greetingLeft: {
    flex: 1,
  },
  greetingText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
  },
  dateText: {
    fontSize: 13,
    color: '#636E72',
    marginTop: 2,
  },
  notificationBtn: {
    cursor: 'pointer',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(0,0,0,0.06)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
  },
  notificationBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    fontSize: 9,
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // ---- Quick Access Grid ----
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 8,
    justifyContent: 'space-between',
  },
  quickAccessItem: {
    cursor: 'pointer',
    width: '25%',
    alignItems: 'center',
    marginBottom: 16,
  },
  quickAccessIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickAccessLabel: {
    fontSize: 12,
    color: '#2D3436',
    fontWeight: '500',
  },

  // ---- Banner Section ----
  bannerContainer: {
    marginBottom: 8,
  },
  bannerScrollContent: {
    paddingHorizontal: 16,
  },
  bannerCard: {
    cursor: 'pointer',
    width: SCREEN_WIDTH - 48,
    marginRight: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  bannerGradient: {
    padding: 20,
    height: 120,
    justifyContent: 'space-between',
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bannerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  bannerAction: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  bannerActionText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },

  // ---- Campus News ----
  newsCard: {
    marginBottom: 10,
  },
  newsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  topBadge: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  topBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  newsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
    lineHeight: 21,
    marginBottom: 8,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newsDate: {
    fontSize: 12,
    color: '#B2BEC3',
  },
  newsViews: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  newsViewsText: {
    fontSize: 12,
    color: '#B2BEC3',
    marginLeft: 4,
  },

  // ---- Hot Second-hand ----
  secondHandScrollContent: {
    paddingHorizontal: 16,
  },
  secondHandCard: {
    width: 180,
    marginRight: 12,
    marginBottom: 12,
    padding: 12,
  },
  secondHandImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    backgroundColor: '#F0F2F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  secondHandImageContainer: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 10,
    backgroundColor: '#F0F2F5',
  },
  secondHandImageActual: {
    width: '100%',
    height: '100%',
  },
  secondHandTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 6,
  },
  secondHandPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  secondHandPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FF6B6B',
  },
  secondHandOriginalPrice: {
    fontSize: 12,
    color: '#B2BEC3',
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
  secondHandSellerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secondHandSeller: {
    fontSize: 12,
    color: '#636E72',
  },
  secondHandTime: {
    fontSize: 11,
    color: '#B2BEC3',
  },

  // ---- Bottom Spacing ----
  bottomSpacing: {
    height: 20,
  },
});
