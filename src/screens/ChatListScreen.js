import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

// ---- Chat List Item ----
function ChatListItem({ chat, onPress }) {
  const { user } = useApp();
  const otherUser = chat.participants.find((p) => p.id !== user.id);
  const lastMessage = chat.messages[chat.messages.length - 1];
  const unreadCount = chat.messages.filter(
    (m) => m.receiverId === user.id && !m.read
  ).length;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.chatItem,
        pressed && { opacity: 0.7 },
      ]}
      onPress={() => onPress(otherUser)}
    >
      {/* Avatar */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{otherUser?.name?.charAt(0) || '?'}</Text>
        {otherUser?.online && <View style={styles.onlineDot} />}
      </View>

      {/* Content */}
      <View style={styles.chatContent}>
        <View style={styles.chatTopRow}>
          <Text style={styles.chatName} numberOfLines={1}>
            {otherUser?.name || '未知用户'}
          </Text>
          <Text style={styles.chatTime}>{lastMessage?.time || ''}</Text>
        </View>
        <Text style={styles.chatPreview} numberOfLines={1}>
          {lastMessage?.content || '暂无消息'}
        </Text>
      </View>

      {/* Unread Badge */}
      {unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
        </View>
      )}
    </Pressable>
  );
}

export default function ChatListScreen({ navigation }) {
  const { user, chatConversations } = useApp();

  const handleChatPress = (otherUser) => {
    navigation.navigate('Chat', {
      userId: otherUser.id,
      userName: otherUser.name,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>聊天</Text>
      </View>

      {/* Chat List */}
      <ScrollView
        style={styles.chatList}
        showsVerticalScrollIndicator={false}
      >
        {chatConversations.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={64} color="#E0E0E0" />
            <Text style={styles.emptyTitle}>暂无聊天</Text>
            <Text style={styles.emptySubtitle}>去校园交友认识新朋友吧～</Text>
            <Pressable
              style={({ pressed }) => [
                styles.goSocialBtn,
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => navigation.navigate('Social')}
            >
              <Text style={styles.goSocialBtnText}>去交友</Text>
            </Pressable>
          </View>
        ) : (
          chatConversations.map((chat) => (
            <ChatListItem
              key={chat.id}
              chat={chat}
              onPress={handleChatPress}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },

  // ---- Header ----
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
  },

  // ---- Chat List ----
  chatList: {
    flex: 1,
  },

  // ---- Chat Item ----
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F5',
    cursor: 'pointer',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#4A90D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#6BCB77',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  chatContent: {
    flex: 1,
  },
  chatTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    flex: 1,
    marginRight: 8,
  },
  chatTime: {
    fontSize: 12,
    color: '#B2BEC3',
  },
  chatPreview: {
    fontSize: 14,
    color: '#636E72',
  },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  unreadBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // ---- Empty State ----
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 120,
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
  goSocialBtn: {
    marginTop: 24,
    backgroundColor: '#FF6B9D',
    borderRadius: 20,
    paddingHorizontal: 32,
    paddingVertical: 12,
    cursor: 'pointer',
  },
  goSocialBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
