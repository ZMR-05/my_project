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
import { useApp } from '../../context/AppContext';

const COURIER_COLORS = {
  '中通快递': '#4A90D9',
  '顺丰速运': '#2D3436',
  '京东快递': '#FF6B6B',
  '韵达快递': '#6BCB77',
  '圆通速递': '#FFD93D',
  '申通快递': '#FF8C42',
};

const STATUS_MAP = {
  pending: { label: '待接单', color: '#FF8C42', bg: '#FFF8F0' },
  accepted: { label: '已接单', color: '#4A90D9', bg: '#EBF5FF' },
  delivering: { label: '配送中', color: '#6BCB77', bg: '#E8F8EC' },
  completed: { label: '已完成', color: '#636E72', bg: '#F0F0F0' },
};

const TIMELINE_STEPS = [
  { key: 'created', label: '订单创建', icon: 'create-outline' },
  { key: 'accepted', label: '已接单', icon: 'checkmark-circle-outline' },
  { key: 'picked', label: '已取件', icon: 'cube-outline' },
  { key: 'delivered', label: '已送达', icon: 'checkmark-done-circle-outline' },
];

export default function ExpressDetailScreen({ route, navigation }) {
  const { order } = route.params;
  const { expressOrders, acceptExpressOrder } = useApp();

  // Find the latest version of this order from context (may have been updated)
  const currentOrder = expressOrders.find(o => o.id === order.id) || order;
  const statusInfo = STATUS_MAP[currentOrder.status] || STATUS_MAP.pending;
  const courierColor = COURIER_COLORS[currentOrder.courier] || '#636E72';

  // Determine current timeline step based on status
  const getCurrentStep = () => {
    switch (currentOrder.status) {
      case 'pending': return 0;
      case 'accepted': return 1;
      case 'delivering': return 2;
      case 'completed': return 3;
      default: return 0;
    }
  };
  const currentStep = getCurrentStep();

  const handleAccept = () => {
    Alert.alert(
      '确认接单',
      `确认接单：${currentOrder.courier} ${currentOrder.pickupCode}？\n取件地点：${currentOrder.location}\n感谢费：¥${currentOrder.reward}`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认接单',
          onPress: () => {
            acceptExpressOrder(currentOrder.id);
            Alert.alert('接单成功', '您已成功接单，请尽快前往取件');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Status badge */}
        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
          <Text style={[styles.statusText, { color: statusInfo.color }]}>
            {statusInfo.label}
          </Text>
        </View>

        {/* Courier company badge */}
        <View style={[styles.courierBadge, { backgroundColor: courierColor }]}>
          <Text style={styles.courierText}>{currentOrder.courier}</Text>
        </View>

        {/* Pickup code */}
        <View style={styles.pickupCodeSection}>
          <Text style={styles.pickupCodeLabel}>取件码</Text>
          <View style={styles.pickupCodeRow}>
            <Text style={styles.pickupCode}>{currentOrder.pickupCode}</Text>
            <Pressable style={styles.copyButton}>
              <Ionicons name="copy-outline" size={20} color="#4A90D9" />
            </Pressable>
          </View>
        </View>

        {/* Package info card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="cube-outline" size={16} color="#636E72" />
            <Text style={styles.infoLabel}>包裹大小</Text>
            <Text style={styles.infoValue}>{currentOrder.size}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={16} color="#636E72" />
            <Text style={styles.infoLabel}>取件地点</Text>
            <Text style={styles.infoValue}>{currentOrder.location}</Text>
          </View>
          {currentOrder.description ? (
            <View style={styles.infoRow}>
              <Ionicons name="document-text-outline" size={16} color="#636E72" />
              <Text style={styles.infoLabel}>备注</Text>
              <Text style={styles.infoValue}>{currentOrder.description}</Text>
            </View>
          ) : null}
        </View>

        {/* Deadline card */}
        <View style={styles.deadlineCard}>
          <Ionicons name="time-outline" size={18} color="#FF8C42" />
          <View style={styles.deadlineInfo}>
            <Text style={styles.deadlineLabel}>截止时间</Text>
            <Text style={styles.deadlineValue}>{currentOrder.deadline}</Text>
          </View>
        </View>

        {/* Reward amount */}
        <View style={styles.rewardSection}>
          <Text style={styles.rewardLabel}>感谢费</Text>
          <Text style={styles.rewardAmount}>
            <Text style={styles.rewardSymbol}>¥</Text>
            {currentOrder.reward}
          </Text>
        </View>

        {/* Requester info card */}
        <View style={styles.requesterCard}>
          <Text style={styles.requesterTitle}>请求人信息</Text>
          <View style={styles.requesterRow}>
            <Avatar name={currentOrder.requester.name} size={40} />
            <View style={styles.requesterInfo}>
              <Text style={styles.requesterName}>{currentOrder.requester.name}</Text>
              <Text style={styles.requesterPhone}>{currentOrder.requester.phone}</Text>
            </View>
            <Pressable style={styles.contactButton}>
              <Text style={styles.contactButtonText}>联系</Text>
            </Pressable>
          </View>
        </View>

        {/* Timeline section */}
        <View style={styles.timelineSection}>
          <Text style={styles.timelineTitle}>订单进度</Text>
          <View style={styles.timeline}>
            {TIMELINE_STEPS.map((step, index) => {
              const isCompleted = index <= currentStep;
              const isLast = index === TIMELINE_STEPS.length - 1;

              return (
                <View key={step.key} style={styles.timelineStep}>
                  {/* Icon + line */}
                  <View style={styles.timelineLeft}>
                    <View
                      style={[
                        styles.timelineDot,
                        isCompleted && styles.timelineDotActive,
                      ]}
                    >
                      <Ionicons
                        name={step.icon}
                        size={14}
                        color={isCompleted ? '#FFFFFF' : '#B2BEC3'}
                      />
                    </View>
                    {!isLast && (
                      <View
                        style={[
                          styles.timelineLine,
                          isCompleted && styles.timelineLineActive,
                        ]}
                      />
                    )}
                  </View>

                  {/* Label */}
                  <View style={styles.timelineRight}>
                    <Text
                      style={[
                        styles.timelineLabel,
                        isCompleted && styles.timelineLabelActive,
                      ]}
                    >
                      {step.label}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Bottom spacing for fixed bar */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        {currentOrder.status === 'pending' ? (
          <Pressable
            style={styles.acceptButton}
            onPress={handleAccept}
          >
            <Text style={styles.acceptButtonText}>接单</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.acceptedButton}>
            <Text style={styles.acceptedButtonText}>
              {currentOrder.status === 'accepted' ? '已接单' : currentOrder.status === 'delivering' ? '配送中' : '已完成'}
            </Text>
          </Pressable>
        )}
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
  statusBadge: {
    alignSelf: 'flex-start',
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  courierBadge: {
    alignSelf: 'flex-start',
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  courierText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pickupCodeSection: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 8,
  },
  pickupCodeLabel: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 8,
  },
  pickupCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pickupCode: {
    fontSize: 42,
    fontWeight: '700',
    color: '#2D3436',
    letterSpacing: 4,
    fontFamily: 'monospace',
  },
  copyButton: {
    cursor: 'pointer',
    marginLeft: 12,
    padding: 6,
  },
  infoCard: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    color: '#636E72',
    marginLeft: 8,
    width: 70,
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: '#2D3436',
    fontWeight: '500',
  },
  deadlineCard: {
    marginHorizontal: 16,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8F0',
    borderRadius: 12,
    padding: 14,
  },
  deadlineInfo: {
    marginLeft: 10,
  },
  deadlineLabel: {
    fontSize: 12,
    color: '#636E72',
  },
  deadlineValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF8C42',
    marginTop: 2,
  },
  rewardSection: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 8,
  },
  rewardLabel: {
    fontSize: 14,
    color: '#636E72',
    marginBottom: 6,
  },
  rewardAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#6BCB77',
  },
  rewardSymbol: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6BCB77',
  },
  requesterCard: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  requesterTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  requesterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  requesterInfo: {
    flex: 1,
    marginLeft: 12,
  },
  requesterName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
  },
  requesterPhone: {
    fontSize: 13,
    color: '#636E72',
    marginTop: 2,
  },
  contactButton: {
    cursor: 'pointer',
    borderWidth: 1,
    borderColor: '#4A90D9',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  contactButtonText: {
    fontSize: 13,
    color: '#4A90D9',
    fontWeight: '600',
  },
  timelineSection: {
    marginHorizontal: 16,
    marginTop: 16,
  },
  timelineTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 16,
  },
  timeline: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  timelineStep: {
    flexDirection: 'row',
    minHeight: 36,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 24,
    marginRight: 12,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E8E8EE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineDotActive: {
    backgroundColor: '#4A90D9',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E8E8EE',
    minHeight: 12,
  },
  timelineLineActive: {
    backgroundColor: '#4A90D9',
  },
  timelineRight: {
    justifyContent: 'center',
    paddingBottom: 12,
  },
  timelineLabel: {
    fontSize: 14,
    color: '#B2BEC3',
  },
  timelineLabelActive: {
    color: '#2D3436',
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 80,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  acceptButton: {
    cursor: 'pointer',
    backgroundColor: '#6BCB77',
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  acceptedButton: {
    cursor: 'pointer',
    backgroundColor: '#E8E8EE',
    borderRadius: 20,
    paddingVertical: 14,
    alignItems: 'center',
  },
  acceptedButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#636E72',
  },
});
