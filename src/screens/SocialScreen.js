import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Avatar } from '../components/Avatar';
import { Tag } from '../components/Tag';
import { SectionHeader } from '../components/SectionHeader';
import { useApp } from '../context/AppContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ---- Interest tag color mapping ----
const INTEREST_COLORS = ['pink', 'blue', 'green', 'yellow', 'purple', 'red'];

// ---- Nearby people data ----
const nearbyPeople = [
  { id: 'n1', name: '小美', avatar: 'girl1' },
  { id: 'n2', name: '阿杰', avatar: 'boy1' },
  { id: 'n3', name: '小芳', avatar: 'girl2' },
  { id: 'n4', name: '大伟', avatar: 'boy2' },
  { id: 'n5', name: '小雨', avatar: 'girl3' },
  { id: 'n6', name: '天翔', avatar: 'boy3' },
  { id: 'n7', name: '婉清', avatar: 'girl1' },
  { id: 'n8', name: '子轩', avatar: 'boy2' },
];

// ---- Gender icon helper ----
function GenderIcon({ gender }) {
  if (gender === '女') {
    return <Ionicons name="female" size={16} color="#FF6B9D" />;
  }
  return <Ionicons name="male" size={16} color="#4A90D9" />;
}

// ---- User Card Component ----
function UserCard({ user, style, onLike, onSkip, isLiked }) {
  return (
    <View style={[styles.userCard, style]}>
      {/* Avatar area */}
      <View style={styles.avatarSection}>
        <Avatar name={user.name} size={120} />
        {/* Online status indicator */}
        {user.online && (
          <View style={styles.onlineIndicator} />
        )}
      </View>

      {/* User info */}
      <View style={styles.userInfoSection}>
        <View style={styles.nameRow}>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userAge}>{user.age}岁</Text>
          <GenderIcon gender={user.gender} />
        </View>
        <Text style={styles.userCollege}>
          {user.college} | {user.grade}
        </Text>
        <Text style={styles.userBio} numberOfLines={2}>
          {user.bio}
        </Text>
      </View>

      {/* Interest tags */}
      <View style={styles.interestsRow}>
        {user.interests.map((interest, index) => (
          <Tag
            key={interest}
            text={interest}
            color={INTEREST_COLORS[index % INTEREST_COLORS.length]}
          />
        ))}
      </View>

      {/* Action buttons */}
      <View style={styles.actionRow}>
        <Pressable style={({ pressed }) => [styles.skipButton, pressed && styles.skipButtonPressed]} onPress={onSkip}>
          <View style={styles.skipButtonInner}>
            <Ionicons name="close" size={28} color="#9B9B9B" />
          </View>
          <Text style={styles.skipButtonText}>跳过</Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.likeButton, pressed && styles.likeButtonPressed]} onPress={onLike}>
          <View style={[styles.likeButtonInner, isLiked && styles.likeButtonInnerLiked]}>
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={28}
              color={isLiked ? '#FFFFFF' : '#FF6B9D'}
            />
          </View>
          <Text style={[styles.likeButtonText, isLiked && styles.likeButtonTextLiked]}>
            {isLiked ? '已喜欢' : '喜欢'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function SocialScreen({ navigation }) {
  const { socialUsers, toggleLikeUser, isLikedUser } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [skippedFeedback, setSkippedFeedback] = useState(false);

  const currentUser = socialUsers[currentIndex];
  const nextUser = socialUsers[currentIndex + 1];
  const hasMore = currentIndex < socialUsers.length - 1;
  const allViewed = currentIndex >= socialUsers.length;

  // 统计在线人数
  const onlineCount = socialUsers.filter(u => u.online).length;

  const handleSkip = useCallback(() => {
    if (hasMore) {
      setSkippedFeedback(true);
      setCurrentIndex(prev => prev + 1);
      setTimeout(() => setSkippedFeedback(false), 300);
    }
  }, [hasMore]);

  const handleLike = useCallback(() => {
    if (!currentUser) return;
    const wasLiked = isLikedUser(currentUser.id);
    toggleLikeUser(currentUser.id);
    if (!wasLiked) {
      Alert.alert('已喜欢！', `你已喜欢 ${currentUser.name}`);
    }
    if (hasMore) {
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentUser, hasMore, isLikedUser, toggleLikeUser]);

  const handleFilter = useCallback(() => {
    Alert.alert('提示', '筛选功能开发中');
  }, []);

  const handleViewMore = useCallback(() => {
    Alert.alert('附近的人', '查看更多附近的人功能开发中');
  }, []);

  const handleNearbyPress = useCallback((person) => {
    navigation.navigate('UserProfile', { user: person });
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* ---- Header ---- */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>校园交友</Text>
        <Pressable style={({ pressed }) => [styles.filterButton, pressed && styles.filterButtonPressed]} onPress={handleFilter}>
          <Ionicons name="options-outline" size={22} color="#2D3436" />
        </Pressable>
      </View>

      {/* ---- Match Stats ---- */}
      <View style={styles.statsBar}>
        <View style={styles.statsContent}>
          <Ionicons name="star-outline" size={14} color="#FF6B9D" />
          <Text style={styles.statsText}>今日推荐 {socialUsers.length}人</Text>
          <View style={styles.statsDivider} />
          <View style={styles.onlineDot} />
          <Text style={styles.statsText}>在线 {onlineCount}人</Text>
        </View>
      </View>

      {/* ---- Card Stack Area ---- */}
      <View style={styles.cardStackArea}>
        {allViewed ? (
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={64} color="#E0E0E0" />
            <Text style={styles.emptyTitle}>今日推荐已看完</Text>
            <Text style={styles.emptySubtitle}>明天再来，会有新的推荐哦～</Text>
          </View>
        ) : currentUser ? (
          <>
            {/* Peek of next card behind */}
            {nextUser && (
              <View style={styles.nextCardPeek}>
                <UserCard user={nextUser} />
              </View>
            )}
            {/* Current card */}
            <View style={[styles.currentCard, skippedFeedback && styles.currentCardFadeOut]}>
              <UserCard
                user={currentUser}
                style={styles.currentCardInner}
                onLike={handleLike}
                onSkip={handleSkip}
                isLiked={isLikedUser(currentUser.id)}
              />
            </View>
          </>
        ) : null}
      </View>

      {/* ---- Nearby People Section ---- */}
      <SectionHeader
        title="附近的人"
        actionText="查看更多"
        onActionPress={handleViewMore}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.nearbyScrollContent}
      >
        {nearbyPeople.map((person) => (
          <Pressable
            key={person.id}
            style={({ pressed }) => [styles.nearbyItem, pressed && styles.nearbyItemPressed]}
            onPress={() => handleNearbyPress(person)}
          >
            <View style={styles.nearbyAvatarWrapper}>
              <Avatar name={person.name} size={52} />
            </View>
            <Text style={styles.nearbyName} numberOfLines={1}>
              {person.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Bottom spacing */}
      <View style={styles.bottomSpacing} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F7',
  },

  // ---- Header ----
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: 'rgba(0,0,0,0.06)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
    cursor: 'pointer',
  },
  filterButtonPressed: {
    opacity: 0.7,
  },

  // ---- Stats Bar ----
  statsBar: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  statsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: 'rgba(0,0,0,0.04)',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  statsText: {
    fontSize: 13,
    color: '#636E72',
    fontWeight: '500',
  },
  statsDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#E8E8EE',
    marginHorizontal: 12,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6BCB77',
    marginRight: 6,
  },

  // ---- Card Stack Area ----
  cardStackArea: {
    height: 420,
    marginHorizontal: 16,
    marginBottom: 12,
    position: 'relative',
  },
  nextCardPeek: {
    position: 'absolute',
    top: 8,
    left: 4,
    right: 4,
    opacity: 0.4,
    transform: [{ scale: 0.95 }],
  },
  currentCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  currentCardFadeOut: {
    opacity: 0.7,
  },
  currentCardInner: {
    shadowColor: 'rgba(255,107,157,0.15)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 8,
  },

  // ---- User Card ----
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  avatarSection: {
    position: 'relative',
    marginBottom: 16,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#6BCB77',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  userInfoSection: {
    alignItems: 'center',
    marginBottom: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3436',
    marginRight: 8,
  },
  userAge: {
    fontSize: 14,
    color: '#636E72',
    marginRight: 4,
  },
  userCollege: {
    fontSize: 13,
    color: '#9B9B9B',
    marginBottom: 8,
  },
  userBio: {
    fontSize: 14,
    color: '#636E72',
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  interestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 16,
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  skipButton: {
    alignItems: 'center',
    cursor: 'pointer',
  },
  skipButtonPressed: {
    opacity: 0.7,
  },
  skipButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  skipButtonText: {
    fontSize: 12,
    color: '#9B9B9B',
    fontWeight: '500',
  },
  likeButton: {
    alignItems: 'center',
    cursor: 'pointer',
  },
  likeButtonPressed: {
    opacity: 0.7,
  },
  likeButtonInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF0F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    borderWidth: 2,
    borderColor: '#FF6B9D',
  },
  likeButtonInnerLiked: {
    backgroundColor: '#FF6B9D',
    borderWidth: 0,
    shadowColor: 'rgba(255,107,157,0.35)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  likeButtonText: {
    fontSize: 12,
    color: '#FF6B9D',
    fontWeight: '500',
  },
  likeButtonTextLiked: {
    color: '#FF6B9D',
  },

  // ---- Empty State ----
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3436',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#9B9B9B',
    marginTop: 8,
  },

  // ---- Nearby People ----
  nearbyScrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  nearbyItem: {
    alignItems: 'center',
    marginRight: 16,
    cursor: 'pointer',
  },
  nearbyItemPressed: {
    opacity: 0.7,
  },
  nearbyAvatarWrapper: {
    marginBottom: 6,
  },
  nearbyName: {
    fontSize: 12,
    color: '#636E72',
    fontWeight: '500',
    width: 52,
    textAlign: 'center',
  },

  // ---- Bottom Spacing ----
  bottomSpacing: {
    height: 20,
  },
});
