import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  Modal,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Avatar } from '../components/Avatar';
import { useApp } from '../context/AppContext';

const { height: SCREEN_H } = Dimensions.get('window');

// ---- Message Categories ----
const CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'system', label: '系统通知' },
  { key: 'trade', label: '交易消息' },
  { key: 'social', label: '交友消息' },
  { key: 'activity', label: '活动通知' },
];

// ---- System avatar icon mapping ----
const SYSTEM_AVATAR_CONFIG = {
  bell: { icon: 'notifications', bg: '#4A90D9' },
  cart: { icon: 'cart', bg: '#FF8C42' },
  calendar: { icon: 'calendar', bg: '#6BCB77' },
  chatbubble: { icon: 'chatbubble', bg: '#FF6B9D' },
};

// ---- Relative time helper ----
function formatRelativeTime(timestamp) {
  if (!timestamp) return '';
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days === 1) return '昨天';
  if (days < 7) return `${days}天前`;
  return `${Math.floor(days / 7)}周前`;
}

// ---- System Avatar Component ----
function SystemAvatar({ type }) {
  const config = SYSTEM_AVATAR_CONFIG[type] || SYSTEM_AVATAR_CONFIG.bell;
  return (
    <View style={[styles.systemAvatar, { backgroundColor: config.bg }]}>
      <Ionicons name={config.icon} size={20} color="#FFFFFF" />
    </View>
  );
}

// ---- Message Item Component ----
function MessageItem({ message, onPress }) {
  const isSystem = ['system', 'trade', 'activity'].includes(message.type);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.messageItem,
        pressed && { opacity: 0.7 },
      ]}
      onPress={() => onPress(message)}
    >
      {/* Avatar */}
      {isSystem ? (
        <SystemAvatar type={message.avatar} />
      ) : (
        <Avatar name={message.title} size={48} />
      )}

      {/* Content */}
      <View style={styles.messageContent}>
        <View style={styles.messageTopRow}>
          <Text
            style={[
              styles.messageTitle,
              message.unread && styles.messageTitleUnread,
            ]}
            numberOfLines={1}
          >
            {message.title}
          </Text>
          <Text style={styles.messageTime}>{formatRelativeTime(message.time)}</Text>
        </View>
        <Text
          style={[
            styles.messagePreview,
            message.unread && styles.messagePreviewUnread,
          ]}
          numberOfLines={1}
        >
          {message.content}
        </Text>
      </View>

      {/* Unread Badge */}
      {message.unread && (
        <View style={styles.unreadBadge} />
      )}
    </Pressable>
  );
}

export default function MessagesScreen({ navigation }) {
  const { messages, markMessageRead, markAllMessagesRead, getUnreadCount } = useApp();
  const [activeCategory, setActiveCategory] = useState('all');
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const unreadCount = getUnreadCount();

  const filteredMessages = useMemo(() => {
    if (activeCategory === 'all') return messages;
    return messages.filter((msg) => msg.type === activeCategory);
  }, [messages, activeCategory]);

  const handleMessagePress = useCallback((msg) => {
    markMessageRead(msg.id);
    setSelectedMessage(msg);
    setDetailModalVisible(true);
  }, [markMessageRead]);

  const handleCloseDetail = useCallback(() => {
    setDetailModalVisible(false);
    setSelectedMessage(null);
  }, []);

  const handleMarkAllRead = useCallback(() => {
    if (unreadCount === 0) {
      Alert.alert('提示', '没有未读消息');
      return;
    }
    markAllMessagesRead();
    Alert.alert('全部已读', `已将 ${unreadCount} 条消息标为已读`);
  }, [markAllMessagesRead, unreadCount]);

  return (
    <View style={styles.container}>
      {/* ---- Header ---- */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          消息{unreadCount > 0 ? ` (${unreadCount})` : ''}
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.headerAction,
            pressed && { opacity: 0.7 },
          ]}
          onPress={handleMarkAllRead}
        >
          <Ionicons name="checkmark-done" size={22} color="#4A90D9" />
        </Pressable>
      </View>

      {/* ---- Category Filters ---- */}
      <View style={styles.categoryContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScrollContent}
        >
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat.key}
              style={({ pressed }) => [
                styles.categoryChip,
                activeCategory === cat.key && styles.categoryChipActive,
                pressed && { opacity: 0.7 },
              ]}
              onPress={() => setActiveCategory(cat.key)}
            >
              <Text
                style={[
                  styles.categoryText,
                  activeCategory === cat.key && styles.categoryTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* ---- Message List ---- */}
      <View style={styles.messageList}>
        {filteredMessages.length > 0 ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {filteredMessages.map((msg) => (
              <MessageItem key={msg.id} message={msg} onPress={handleMessagePress} />
            ))}
            <View style={styles.bottomSpacing} />
          </ScrollView>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={48} color="#D0D0D0" />
            <Text style={styles.emptyTitle}>暂无消息</Text>
            <Text style={styles.emptySubtitle}>当前分类下没有消息</Text>
          </View>
        )}
      </View>

      {/* ---- Message Detail Modal ---- */}
      <Modal
        visible={detailModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseDetail}
      >
        <Pressable style={modalStyles.overlay} onPress={handleCloseDetail}>
          <Pressable style={modalStyles.card} onPress={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <View style={modalStyles.header}>
              {selectedMessage && (
                <SystemAvatar type={selectedMessage.avatar} />
              )}
              <View style={modalStyles.headerInfo}>
                <Text style={modalStyles.headerTitle}>{selectedMessage?.title}</Text>
                <Text style={modalStyles.headerTime}>{selectedMessage ? formatRelativeTime(selectedMessage.time) : ''}</Text>
              </View>
              <Pressable onPress={handleCloseDetail} style={modalStyles.closeBtn}>
                <Ionicons name="close" size={22} color="#636E72" />
              </Pressable>
            </View>

            {/* Modal Body */}
            <View style={modalStyles.body}>
              <Text style={modalStyles.bodyText}>{selectedMessage?.content}</Text>
            </View>

            {/* Modal Footer */}
            <View style={modalStyles.footer}>
              <Pressable
                style={({ pressed }) => [modalStyles.footerBtn, pressed && { opacity: 0.7 }]}
                onPress={handleCloseDetail}
              >
                <Text style={modalStyles.footerBtnText}>知道了</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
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
  headerAction: {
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
  },

  // ---- Category Filters ----
  categoryContainer: {
    marginBottom: 8,
  },
  categoryScrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E8EE',
  },
  categoryChipActive: {
    backgroundColor: '#4A90D9',
    borderColor: '#4A90D9',
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#636E72',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },

  // ---- Message List ----
  messageList: {
    flex: 1,
  },

  // ---- Message Item ----
  messageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F5',
    cursor: 'pointer',
  },
  messageContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  messageTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  messageTitle: {
    fontSize: 15,
    fontWeight: '400',
    color: '#636E72',
    flex: 1,
  },
  messageTitleUnread: {
    fontWeight: '600',
    color: '#2D3436',
  },
  messageTime: {
    fontSize: 12,
    color: '#B2BEC3',
    marginLeft: 8,
  },
  messagePreview: {
    fontSize: 13,
    color: '#B2BEC3',
    lineHeight: 18,
  },
  messagePreviewUnread: {
    color: '#636E72',
  },

  // ---- System Avatar ----
  systemAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ---- Unread Badge (dot style) ----
  unreadBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF6B6B',
  },

  // ---- Empty State ----
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#9B9B9B',
    marginTop: 6,
  },

  // ---- Bottom Spacing ----
  bottomSpacing: {
    height: 20,
  },
});

// ---- Modal Styles ----
const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxHeight: SCREEN_H * 0.5,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F5',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2D3436',
    marginBottom: 2,
  },
  headerTime: {
    fontSize: 12,
    color: '#B2BEC3',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  bodyText: {
    fontSize: 15,
    color: '#2D3436',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  footerBtn: {
    backgroundColor: '#4A90D9',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  footerBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
