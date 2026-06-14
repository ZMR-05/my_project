import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
  Image,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PriceTag } from '../../components/PriceTag';
import { Tag } from '../../components/Tag';
import { Avatar } from '../../components/Avatar';
import { useApp } from '../../context/AppContext';
import WebPressable from '../../components/WebPressable';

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

export default function SecondHandDetailScreen({ route, navigation }) {
  const { item } = route.params;
  const { toggleFavorite, isFavorited, addBrowseRecord } = useApp();

  React.useEffect(() => {
    addBrowseRecord({ id: `sh_${item.id}`, title: item.title, type: 'secondhand', price: item.price, time: '刚刚' });
  }, [item.id]);

  const iconBgColor = CATEGORY_COLORS[item.category] || '#636E72';
  const iconName = CATEGORY_ICONS[item.category] || 'cube';
  const favorited = isFavorited(item.id);

  const handleToggleFavorite = () => {
    toggleFavorite(item.id);
  };

  const handleContactSeller = () => {
    Alert.alert(
      '联系卖家',
      `卖家：${item.seller.name}\n学院：${item.seller.college}`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '发送消息',
          onPress: () => {
            // Navigate to chat or show contact info
            Alert.alert('提示', '消息功能开发中，请通过其他方式联系卖家');
          },
        },
      ]
    );
  };

  const handleWant = () => {
    Alert.alert(
      '我想要',
      `已通知卖家"${item.seller.name}"，请等待回复`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          onPress: () => {},
        },
      ]
    );
  };

  const [imageError, setImageError] = React.useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Image area - show real images if available, otherwise show category icon */}
        {item.images && item.images.length > 0 && !imageError ? (
          <View style={styles.imageContainer}>
            <Image 
              source={typeof item.images[0] === 'string' ? { uri: item.images[0] } : item.images[0]} 
              style={styles.itemImage} 
              resizeMode="cover"
              onError={(e) => {
                console.log('Detail image load error:', e.nativeEvent.error);
                setImageError(true);
              }}
            />
          </View>
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: iconBgColor + '20' }]}>
            <Ionicons name={iconName} size={64} color={iconBgColor} />
            <Text style={{ marginTop: 8, color: iconBgColor }}>{item.images && item.images.length > 0 ? '图片加载失败' : '无图片'}</Text>
          </View>
        )}

        {/* Title */}
        <Text style={styles.title}>{item.title}</Text>

        {/* Price section */}
        <View style={styles.priceSection}>
          <PriceTag price={item.price} originalPrice={item.originalPrice} size="large" />
        </View>

        {/* Info row: condition + category + location */}
        <View style={styles.infoRow}>
          <Tag text={item.condition} color="green" />
          <Tag text={item.category} color="blue" />
          <Tag text={item.location} color="yellow" />
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Seller info section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>卖家信息</Text>
          <View style={styles.sellerCard}>
            <Avatar name={item.seller.name} size={44} />
            <View style={styles.sellerInfo}>
              <Text style={styles.sellerName}>{item.seller.name}</Text>
              <Text style={styles.sellerCollege}>{item.seller.college}</Text>
            </View>
            <WebPressable style={styles.contactButton} onPress={handleContactSeller}>
              <Text style={styles.contactButtonText}>联系卖家</Text>
            </WebPressable>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Description section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>商品描述</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>

        {/* Bottom spacing for fixed bar */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <WebPressable
          style={styles.favoriteButton}
          onPress={handleToggleFavorite}
        >
          <Ionicons
            name={favorited ? 'heart' : 'heart-outline'}
            size={22}
            color={favorited ? '#FF6B6B' : '#636E72'}
          />
          <Text style={[styles.favoriteText, favorited && styles.favoriteTextActive]}>
            收藏
          </Text>
        </WebPressable>
        <WebPressable
          style={styles.wantButton}
          onPress={handleWant}
        >
          <Text style={styles.wantButtonText}>我想要</Text>
        </WebPressable>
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
  imageContainer: {
    width: '100%',
    height: 280,
    backgroundColor: '#F0F2F5',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3436',
    paddingHorizontal: 16,
    marginTop: 16,
    lineHeight: 28,
  },
  priceSection: {
    paddingHorizontal: 16,
    marginTop: 12,
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginTop: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F2F5',
    marginHorizontal: 16,
    marginVertical: 16,
  },
  section: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 12,
  },
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
  },
  sellerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  sellerName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
  },
  sellerCollege: {
    fontSize: 12,
    color: '#636E72',
    marginTop: 2,
  },
  contactButton: {
    cursor: 'pointer',
    borderWidth: 1,
    borderColor: '#4A90D9',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  contactButtonText: {
    fontSize: 13,
    color: '#4A90D9',
    fontWeight: '600',
  },
  description: {
    fontSize: 14,
    color: '#2D3436',
    lineHeight: 22,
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
  favoriteButton: {
    cursor: 'pointer',
    alignItems: 'center',
    marginRight: 16,
    paddingVertical: 4,
  },
  favoriteText: {
    fontSize: 11,
    color: '#636E72',
    marginTop: 2,
  },
  favoriteTextActive: {
    color: '#FF6B6B',
  },
  wantButton: {
    cursor: 'pointer',
    flex: 1,
    backgroundColor: '#FF6B6B',
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: 'center',
  },
  wantButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
