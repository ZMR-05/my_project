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

// ---- Interest tag color mapping ----
const INTEREST_COLORS = ['pink', 'blue', 'green', 'yellow', 'purple', 'red'];

// ---- Gender Icon Component ----
function GenderIcon({ gender }) {
  if (gender === '女') {
    return <Ionicons name="female" size={16} color="#FF6B9D" />;
  }
  return <Ionicons name="male" size={16} color="#4A90D9" />;
}

export default function UserProfileScreen({ route, navigation }) {
  const { user } = route.params;
  const { toggleFollowUser, isFollowedUser, toggleLikeUser, isLikedUser } = useApp();

  const followed = isFollowedUser(user.id);
  const liked = isLikedUser(user.id);

  const handleToggleFollow = () => {
    toggleFollowUser(user.id);
  };

  const handleGreet = () => {
    toggleLikeUser(user.id);
    Alert.alert(
      '打招呼',
      `已向${user.name}发送打招呼！`,
      [{ text: '确定', style: 'cancel' }]
    );
  };

  const handleChat = () => {
    navigation.navigate('Chat', { userId: user.id, userName: user.name });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* ---- Back Button ---- */}
        <Pressable
          style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#2D3436" />
        </Pressable>

        {/* ---- Avatar ---- */}
        <View style={styles.avatarSection}>
          <Avatar name={user.name} size={100} />
          {/* Online status indicator */}
          {user.online && (
            <View style={styles.onlineIndicator} />
          )}
        </View>

        {/* ---- Name, Age, Gender ---- */}
        <View style={styles.nameRow}>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userAge}>{user.age}岁</Text>
          <GenderIcon gender={user.gender} />
        </View>

        {/* ---- College and Grade ---- */}
        <Text style={styles.collegeText}>
          {user.college} | {user.grade}
        </Text>

        {/* ---- Bio ---- */}
        <Text style={styles.bioText}>{user.bio}</Text>

        {/* ---- Online Status ---- */}
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, user.online ? styles.statusOnline : styles.statusOffline]} />
          <Text style={styles.statusText}>
            {user.online ? '当前在线' : '当前离线'}
          </Text>
        </View>

        {/* ---- Interest Tags ---- */}
        <View style={styles.interestsSection}>
          <Text style={styles.sectionTitle}>兴趣爱好</Text>
          <View style={styles.interestsRow}>
            {user.interests.map((interest, index) => (
              <Tag
                key={interest}
                text={interest}
                color={INTEREST_COLORS[index % INTEREST_COLORS.length]}
              />
            ))}
          </View>
        </View>

        {/* ---- Action Buttons ---- */}
        <View style={styles.actionRow}>
          <Pressable
            style={({ pressed }) => [styles.chatButton, pressed && styles.chatButtonPressed]}
            onPress={handleChat}
          >
            <Ionicons name="chatbubble" size={18} color="#FFFFFF" />
            <Text style={styles.chatButtonText}>发消息</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.followButton,
              followed && styles.followButtonActive,
              pressed && styles.followButtonPressed,
            ]}
            onPress={handleToggleFollow}
          >
            <Ionicons
              name={followed ? 'heart' : 'heart-outline'}
              size={18}
              color="#FF6B9D"
            />
            <Text style={[
              styles.followButtonText,
              followed && styles.followButtonTextActive,
            ]}>
              {followed ? '已关注' : '关注'}
            </Text>
          </Pressable>
        </View>

        {/* Bottom spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5F7',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    alignItems: 'center',
  },

  // ---- Back Button ----
  backButton: {
    position: 'absolute',
    top: 12,
    left: 16,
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
    zIndex: 1,
    cursor: 'pointer',
  },
  backButtonPressed: {
    opacity: 0.7,
  },

  // ---- Avatar Section ----
  avatarSection: {
    position: 'relative',
    marginTop: 40,
    marginBottom: 16,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6BCB77',
    borderWidth: 3,
    borderColor: '#FFF5F7',
  },

  // ---- Name Row ----
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
  },
  userAge: {
    fontSize: 15,
    color: '#636E72',
  },

  // ---- College ----
  collegeText: {
    fontSize: 14,
    color: '#9B9B9B',
    marginTop: 6,
  },

  // ---- Bio ----
  bioText: {
    fontSize: 14,
    color: '#636E72',
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 20,
  },

  // ---- Online Status ----
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusOnline: {
    backgroundColor: '#6BCB77',
  },
  statusOffline: {
    backgroundColor: '#B2BEC3',
  },
  statusText: {
    fontSize: 13,
    color: '#9B9B9B',
  },

  // ---- Interests Section ----
  interestsSection: {
    width: '100%',
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  interestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  // ---- Action Buttons ----
  actionRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    marginTop: 24,
  },
  chatButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    shadowColor: 'rgba(74,144,217,0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
    cursor: 'pointer',
  },
  chatButtonPressed: {
    opacity: 0.7,
  },
  chatButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  followButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FF6B9D',
    gap: 8,
    cursor: 'pointer',
  },
  followButtonPressed: {
    opacity: 0.7,
  },
  followButtonActive: {
    backgroundColor: '#FFF0F5',
  },
  followButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B9D',
  },
  followButtonTextActive: {
    color: '#FF6B9D',
  },

  // ---- Bottom Spacing ----
  bottomSpacing: {
    height: 40,
  },
});
