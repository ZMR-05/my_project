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
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../../components/Avatar';
import { Tag } from '../../components/Tag';
import { useApp } from '../../context/AppContext';

export default function LostFoundDetailScreen({ route, navigation }) {
  const { item } = route.params;
  const { user, lostFoundItems, resolveLostFound } = useApp();

  // Find the latest version of this item from context (may have been resolved)
  const currentItem = lostFoundItems.find(i => i.id === item.id) || item;
  const isLost = currentItem.type === 'lost';
  const isResolved = currentItem.resolved;

  // Check if current user is the owner
  const isOwner = currentItem.reporter && currentItem.reporter.name === user.name;

  const handleResolve = () => {
    Alert.alert(
      '标记已解决',
      '确认将此信息标记为已解决？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认',
          onPress: () => {
            resolveLostFound(currentItem.id);
            Alert.alert('操作成功', '已标记为已解决');
          },
        },
      ]
    );
  };

  const handleClue = () => {
    Alert.alert(
      '提供线索',
      `联系发布者：${currentItem.contact}`,
      [{ text: '确定', style: 'cancel' }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Type banner */}
        <View
          style={[
            styles.typeBanner,
            isLost ? styles.typeBannerLost : styles.typeBannerFound,
          ]}
        >
          <Ionicons
            name={isLost ? 'search-outline' : 'gift-outline'}
            size={20}
            color="#FFFFFF"
          />
          <Text style={styles.typeBannerText}>
            {isLost ? '寻物启事' : '失物招领'}
          </Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>{currentItem.title}</Text>

        {/* Image placeholder area if images exist */}
        {currentItem.images && currentItem.images.length > 0 && (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="image-outline" size={48} color="#B2BEC3" />
            <Text style={styles.imagePlaceholderText}>
              {currentItem.images.length} 张图片
            </Text>
          </View>
        )}

        {/* Info grid (2x2) */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>类别</Text>
            <Text style={styles.infoCellValue}>{currentItem.category}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>地点</Text>
            <Text style={styles.infoCellValue}>{currentItem.location}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>日期</Text>
            <Text style={styles.infoCellValue}>{currentItem.date}</Text>
          </View>
          <View style={styles.infoCell}>
            <Text style={styles.infoCellLabel}>状态</Text>
            <View style={styles.statusCell}>
              <Tag
                text={isResolved ? '已解决' : '寻找中'}
                color={isResolved ? 'green' : 'red'}
              />
            </View>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Description section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>详细描述</Text>
          <Text style={styles.description}>{currentItem.description}</Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Reporter info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>发布者</Text>
          <View style={styles.reporterRow}>
            <Avatar name={currentItem.reporter.name} size={40} />
            <Text style={styles.reporterName}>{currentItem.reporter.name}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Contact info card */}
        <View style={styles.contactCard}>
          <View style={styles.contactRow}>
            <Ionicons name="call-outline" size={16} color="#636E72" />
            <Text style={styles.contactText}>{currentItem.contact}</Text>
            <Pressable style={styles.copyButton}>
              <Ionicons name="copy-outline" size={16} color="#4A90D9" />
            </Pressable>
          </View>
        </View>

        {/* Resolved banner */}
        {isResolved && (
          <View style={styles.resolvedBanner}>
            <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            <Text style={styles.resolvedText}>此信息已标记为已解决</Text>
          </View>
        )}

        {/* Bottom spacing for fixed bar */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        {isOwner && !isResolved ? (
          <Pressable
            style={styles.resolveButton}
            onPress={handleResolve}
          >
            <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.resolveButtonText}>标记已解决</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.clueButton}
            onPress={handleClue}
          >
            <Ionicons name="chatbubble-ellipses-outline" size={18} color="#FFFFFF" />
            <Text style={styles.clueButtonText}>我认识/我有线索</Text>
          </Pressable>
        )}
        <Pressable style={styles.shareButton}>
          <Ionicons name="share-social-outline" size={20} color="#4A90D9" />
          <Text style={styles.shareButtonText}>分享</Text>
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
  typeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  typeBannerLost: {
    backgroundColor: '#FF6B6B',
  },
  typeBannerFound: {
    backgroundColor: '#6BCB77',
  },
  typeBannerText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3436',
    paddingHorizontal: 16,
    marginTop: 16,
    lineHeight: 28,
  },
  imagePlaceholder: {
    marginHorizontal: 16,
    marginTop: 12,
    height: 160,
    borderRadius: 12,
    backgroundColor: '#F0F2F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    fontSize: 13,
    color: '#B2BEC3',
    marginTop: 6,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  infoCell: {
    width: '50%',
    padding: 14,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F2F5',
  },
  infoCellLabel: {
    fontSize: 12,
    color: '#636E72',
    marginBottom: 4,
  },
  infoCellValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
  },
  statusCell: {
    marginTop: -2,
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
  description: {
    fontSize: 14,
    color: '#2D3436',
    lineHeight: 22,
  },
  reporterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reporterName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
    marginLeft: 12,
  },
  contactCard: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactText: {
    flex: 1,
    fontSize: 14,
    color: '#2D3436',
    fontWeight: '500',
    marginLeft: 8,
  },
  copyButton: {
    cursor: 'pointer',
    padding: 4,
  },
  resolvedBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6BCB77',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 6,
  },
  resolvedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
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
  clueButton: {
    cursor: 'pointer',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    borderRadius: 20,
    paddingVertical: 12,
    marginRight: 12,
    gap: 6,
  },
  clueButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  resolveButton: {
    cursor: 'pointer',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6BCB77',
    borderRadius: 20,
    paddingVertical: 12,
    marginRight: 12,
    gap: 6,
  },
  resolveButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  shareButton: {
    cursor: 'pointer',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4A90D9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 4,
  },
  shareButtonText: {
    fontSize: 14,
    color: '#4A90D9',
    fontWeight: '500',
  },
});
