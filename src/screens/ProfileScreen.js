import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import EditProfileModal from '../components/EditProfileModal';

const { height: SCREEN_H } = Dimensions.get('window');

// ---- Custom Modal for Favorites / Browse History ----
function ListModal({ visible, title, onClose, children, actionButton }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={modalStyles.overlay}>
        <View style={modalStyles.sheet}>
          <View style={modalStyles.header}>
            <Text style={modalStyles.headerTitle}>{title}</Text>
            <Pressable onPress={onClose} style={modalStyles.closeBtn}>
              <Ionicons name="close" size={22} color="#636E72" />
            </Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} style={modalStyles.body}>
            {children}
          </ScrollView>
          {actionButton && (
            <View style={modalStyles.footer}>{actionButton}</View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_H * 0.75,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E8E8EE',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2D3436',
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
    paddingTop: 12,
    maxHeight: SCREEN_H * 0.55,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  // Item row
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F0',
  },
  itemIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F8F9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 4,
  },
  itemMeta: {
    fontSize: 12,
    color: '#636E72',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#B2BEC3',
    paddingVertical: 40,
  },
  actionBtn: {
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  dangerBtn: {
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
});

// ---- Stat Item Component ----
function StatItem({ icon, label, value, color, onPress }) {
  return (
    <Pressable style={styles.statItem} onPress={onPress}>
      <View style={[styles.statIconBox, { backgroundColor: color + '12' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

// ---- Menu Item Component ----
function MenuItem({ label, icon, iconColor, onPress, badge }) {
  return (
    <Pressable
      style={styles.menuItem}
      onPress={onPress}
    >
      <View style={[styles.menuIconBox, { backgroundColor: iconColor + '12' }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
      {badge > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={18} color="#C0C0C0" />
    </Pressable>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, setUser, orders, favorites, userPosts, messages, markAllMessagesRead, secondHandItems, browseHistory, clearBrowseHistory, getUnreadChatCount } = useApp();

  // Modal states
  const [favModalVisible, setFavModalVisible] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [editProfileVisible, setEditProfileVisible] = useState(false);

  const unreadCount = messages.filter(m => m.unread).length;
  const unreadChatCount = getUnreadChatCount();

  // ---- Service Menu Handlers ----
  const handleServiceMenu = (label) => {
    switch (label) {
      case '我的二手':
        navigation.navigate('SecondHand');
        break;
      case '我的订单':
        navigation.navigate('Orders');
        break;
      case '我的快递':
        navigation.navigate('Express');
        break;
      case '我的拼团':
        navigation.navigate('Carpool');
        break;
      default:
        break;
    }
  };

  // ---- Other Menu Handlers ----
  const handleOtherMenu = (label) => {
    switch (label) {
      case '收藏夹':
        setFavModalVisible(true);
        break;
      case '浏览记录':
        setHistoryModalVisible(true);
        break;
      case '地址管理':
        navigation.navigate('Address');
        break;
      case '帮助与反馈':
        Alert.alert(
          '帮助与反馈',
          '常见问题:\n\n1. 如何发布帖子?\n   点击底部"+"按钮即可发布。\n\n2. 如何接单?\n   进入快递代拿页面点击"立即接单"。\n\n3. 如何联系客服?\n   发送邮件至 support@campus.com',
          [
            { text: '提交反馈', onPress: () => Alert.alert('提交反馈', '感谢您的反馈！我们会尽快处理。') },
            { text: '确定', style: 'cancel' },
          ]
        );
        break;
      case '设置':
        Alert.alert(
          '设置',
          '请选择设置项:',
          [
            { text: '清除缓存', onPress: () => Alert.alert('清除缓存', '缓存已清除成功！') },
            { text: '消息设置', onPress: () => {
              const unread = messages.filter(m => m.unread).length;
              Alert.alert('消息设置', `当前有 ${unread} 条未读消息`, [
                { text: '全部已读', onPress: () => { markAllMessagesRead(); Alert.alert('提示', '所有消息已标记为已读'); } },
                { text: '确定', style: 'cancel' },
              ]);
            }},
            { text: '关于', onPress: () => Alert.alert('关于', '校园一键通 v1.0.0\n\n专为校园生活打造的一站式服务平台。') },
            { text: '取消', style: 'cancel' },
          ]
        );
        break;
      default:
        break;
    }
  };

  // ---- Edit Profile Handler ----
  const handleEditProfile = () => {
    setEditProfileVisible(true);
  };

  const handleSaveProfile = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={true}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ---- Profile Header ---- */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatarCircle, { backgroundColor: user.avatarColor || '#4A90D9' }]}>
            <Text style={styles.avatarInitial}>
              {user.name.charAt(0)}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user.name}</Text>
            <Text style={styles.profileSub}>
              {user.college} | {user.grade}
            </Text>
          </View>
          <Pressable
            style={styles.editButton}
            onPress={handleEditProfile}
          >
            <Text style={styles.editButtonText}>编辑资料</Text>
          </Pressable>
        </View>

        {/* ---- Stats Row ---- */}
        <View style={styles.statsCard}>
          <View style={styles.statsRow}>
            <StatItem
              icon="wallet-outline"
              label="余额"
              value={`¥${user.balance.toFixed(2)}`}
              color="#FF8C42"
              onPress={() => Alert.alert('我的余额', `当前余额: ¥${user.balance.toFixed(2)}\n\n充值功能开发中...`)}
            />
            <View style={styles.statDivider} />
            <StatItem
              icon="receipt-outline"
              label="订单"
              value={String(orders.length)}
              color="#4A90D9"
              onPress={() => navigation.navigate('Orders')}
            />
            <View style={styles.statDivider} />
            <StatItem
              icon="heart-outline"
              label="收藏"
              value={String(favorites.length)}
              color="#FF6B6B"
              onPress={() => setFavModalVisible(true)}
            />
            <View style={styles.statDivider} />
            <StatItem
              icon="create-outline"
              label="发布"
              value={String(userPosts.length)}
              color="#6BCB77"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Post' })}
            />
          </View>
        </View>

        {/* ---- Service Menu Section ---- */}
        <View style={[styles.menuCard, { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 }]}>
          <Text style={styles.sectionTitle}>我的服务</Text>
          {[
            { label: '我的二手', icon: 'cart-outline' },
            { label: '我的订单', icon: 'receipt-outline' },
            { label: '我的快递', icon: 'cube-outline' },
            { label: '我的拼团', icon: 'people-outline' },
          ].map((item, index) => (
            <React.Fragment key={item.label}>
              <MenuItem
                label={item.label}
                icon={item.icon}
                iconColor="#4A90D9"
                onPress={() => handleServiceMenu(item.label)}
              />
              {index < 3 && <View style={styles.menuDivider} />}
            </React.Fragment>
          ))}
        </View>

        {/* ---- Chat Menu Section ---- */}
        <View style={[styles.menuCard, { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 }]}>
          <Text style={styles.sectionTitle}>消息</Text>
          <MenuItem
            label="我的聊天"
            icon="chatbubble-outline"
            iconColor="#4A90D9"
            badge={unreadChatCount}
            onPress={() => navigation.navigate('ChatList')}
          />
        </View>

        {/* ---- Other Menu Section ---- */}
        <View style={[styles.menuCard, { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginHorizontal: 16, marginBottom: 12 }]}>
          <Text style={styles.sectionTitle}>其他</Text>
          {[
            { label: '收藏夹', icon: 'heart-outline' },
            { label: '浏览记录', icon: 'time-outline' },
            { label: '地址管理', icon: 'location-outline' },
            { label: '帮助与反馈', icon: 'help-circle-outline' },
            { label: '设置', icon: 'settings-outline' },
          ].map((item, index) => (
            <React.Fragment key={item.label}>
              <MenuItem
                label={item.label}
                icon={item.icon}
                iconColor="#4A90D9"
                onPress={() => handleOtherMenu(item.label)}
              />
              {index < 4 && <View style={styles.menuDivider} />}
            </React.Fragment>
          ))}
        </View>

        {/* ---- Version Info ---- */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>校园一键通 v1.0.0</Text>
        </View>
      </ScrollView>

      {/* ---- Favorites Modal ---- */}
      <ListModal
        visible={favModalVisible}
        title={`我的收藏 (${favorites.length})`}
        onClose={() => setFavModalVisible(false)}
        actionButton={
          <Pressable
            style={modalStyles.actionBtn}
            onPress={() => { setFavModalVisible(false); navigation.navigate('SecondHand'); }}
          >
            <Text style={modalStyles.actionBtnText}>查看二手市场</Text>
          </Pressable>
        }
      >
        {favorites.length === 0 ? (
          <Text style={modalStyles.emptyText}>您当前没有收藏任何物品</Text>
        ) : (
          (() => {
            const favItems = secondHandItems.filter(item => favorites.includes(item.id));
            if (favItems.length === 0) {
              return <Text style={modalStyles.emptyText}>您收藏的物品可能已被下架</Text>;
            }
            return favItems.map(item => (
              <View key={item.id} style={modalStyles.itemRow}>
                <View style={[modalStyles.itemIconBox, { backgroundColor: '#FF6B6B15' }]}>
                  <Ionicons name="heart" size={18} color="#FF6B6B" />
                </View>
                <View style={modalStyles.itemContent}>
                  <Text style={modalStyles.itemTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={modalStyles.itemMeta}>
                    ¥{item.price}  |  {item.condition}  |  {item.seller?.name || '未知卖家'}
                  </Text>
                </View>
              </View>
            ));
          })()
        )}
      </ListModal>

      {/* ---- Browse History Modal ---- */}
      <ListModal
        visible={historyModalVisible}
        title={`浏览记录 (${browseHistory.length})`}
        onClose={() => setHistoryModalVisible(false)}
        actionButton={
          browseHistory.length > 0 && (
            <Pressable
              style={modalStyles.dangerBtn}
              onPress={() => { clearBrowseHistory(); }}
            >
              <Text style={modalStyles.actionBtnText}>清空记录</Text>
            </Pressable>
          )
        }
      >
        {browseHistory.length === 0 ? (
          <Text style={modalStyles.emptyText}>您还没有浏览记录</Text>
        ) : (
          (() => {
            const typeMap = { secondhand: '二手', express: '快递', lostfound: '失物招领', carpool: '拼车', groupbuy: '拼团', job: '兼职' };
            const iconMap = { secondhand: 'cart-outline', express: 'cube-outline', lostfound: 'search-outline', carpool: 'car-outline', groupbuy: 'storefront-outline', job: 'briefcase-outline' };
            const colorMap = { secondhand: '#FF6B6B', express: '#4A90D9', lostfound: '#9B59B6', carpool: '#6BCB77', groupbuy: '#FF8C42', job: '#FFD93D' };
            return browseHistory.map(item => {
              const typeLabel = typeMap[item.type] || item.type;
              const extra = item.price ? ` ¥${item.price}` : item.reward ? ` 赏金¥${item.reward}` : item.cost ? ` ¥${item.cost}/人` : item.groupPrice ? ` ¥${item.groupPrice}` : '';
              return (
                <View key={item.id} style={modalStyles.itemRow}>
                  <View style={[modalStyles.itemIconBox, { backgroundColor: (colorMap[item.type] || '#4A90D9') + '15' }]}>
                    <Ionicons name={iconMap[item.type] || 'time-outline'} size={18} color={colorMap[item.type] || '#4A90D9'} />
                  </View>
                  <View style={modalStyles.itemContent}>
                    <Text style={modalStyles.itemTitle} numberOfLines={1}>[{typeLabel}] {item.title}{extra}</Text>
                    <Text style={modalStyles.itemMeta}>{item.time}</Text>
                  </View>
                </View>
              );
            });
          })()
        )}
      </ListModal>

      <EditProfileModal
        visible={editProfileVisible}
        user={user}
        onSave={handleSaveProfile}
        onClose={() => setEditProfileVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // ---- Profile Header ----
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#4A90D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowColor: '#4A90D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarInitial: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 6,
  },
  profileSub: {
    fontSize: 14,
    color: '#8B92A8',
    fontWeight: '500',
  },
  editButton: {
    backgroundColor: '#F0F4FF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  editButtonText: {
    fontSize: 13,
    color: '#4A90D9',
    fontWeight: '600',
  },

  // ---- Stats Row ----
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  statIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8B92A8',
    marginTop: 4,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#F0F0F5',
  },

  // ---- Menu Section ----
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    color: '#2D3436',
    fontWeight: '500',
  },
  badge: {
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  menuDivider: {
    height: 0.5,
    backgroundColor: '#F0F0F5',
    marginLeft: 54,
  },

  // ---- Version ----
  versionContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  versionText: {
    fontSize: 12,
    color: '#C0C5D0',
    fontWeight: '500',
  },
});
