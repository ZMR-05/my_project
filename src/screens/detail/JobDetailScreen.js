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

// ---- Type tag color mapping ----
const TYPE_TAG_COLORS = {
  '校内兼职': 'blue',
  '家教': 'purple',
  '校外兼职': 'yellow',
  '线上兼职': 'green',
};

// ---- Info Card Component ----
function InfoCard({ icon, iconColor, label, value }) {
  return (
    <View style={styles.infoCard}>
      <View style={[styles.infoCardIcon, { backgroundColor: iconColor + '15' }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <View style={styles.infoCardContent}>
        <Text style={styles.infoCardLabel}>{label}</Text>
        <Text style={styles.infoCardValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function JobDetailScreen({ route, navigation }) {
  const { job } = route.params;
  const { applyJob, isAppliedJob, toggleFavorite, isFavorited } = useApp();

  const tagColor = TYPE_TAG_COLORS[job.type] || 'blue';
  const applied = isAppliedJob(job.id);
  const favorited = isFavorited(job.id);

  const handleApply = () => {
    if (applied) {
      Alert.alert('提示', '您已申请过此岗位');
      return;
    }
    Alert.alert(
      '确认申请',
      `确认申请"${job.title}"？\n公司：${job.company}\n薪资：${job.salary}`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认申请',
          onPress: () => {
            applyJob(job.id);
            Alert.alert('申请成功', `已成功申请"${job.title}"，请等待回复`);
          },
        },
      ]
    );
  };

  const handleToggleFavorite = () => {
    toggleFavorite(job.id);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* ---- Job Title ---- */}
        <Text style={styles.title}>{job.title}</Text>

        {/* ---- Company / Poster Row ---- */}
        <View style={styles.companyRow}>
          <Avatar name={job.poster.name} size={36} />
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>{job.company}</Text>
            <Text style={styles.posterName}>{job.poster.name}</Text>
          </View>
          <Tag text={job.type} color={tagColor} />
        </View>

        {/* ---- Salary ---- */}
        <View style={styles.salaryCard}>
          <Ionicons name="cash-outline" size={22} color="#6BCB77" />
          <Text style={styles.salary}>{job.salary}</Text>
        </View>

        {/* ---- Tags Row ---- */}
        {job.tags && job.tags.length > 0 && (
          <View style={styles.tagsRow}>
            {job.tags.map((tag, index) => (
              <Tag key={index} text={tag} color={index % 2 === 0 ? 'green' : 'yellow'} />
            ))}
          </View>
        )}

        {/* ---- Info Cards Grid ---- */}
        <View style={styles.infoGrid}>
          <InfoCard
            icon="time-outline"
            iconColor="#4A90D9"
            label="工作时间"
            value={job.hours}
          />
          <InfoCard
            icon="location-outline"
            iconColor="#FF6B6B"
            label="工作地点"
            value={job.location}
          />
          <InfoCard
            icon="calendar-outline"
            iconColor="#F39C12"
            label="截止日期"
            value={job.deadline}
          />
        </View>

        {/* ---- Divider ---- */}
        <View style={styles.divider} />

        {/* ---- Requirements Section ---- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>岗位要求</Text>
          <Text style={styles.sectionText}>{job.requirements}</Text>
        </View>

        {/* ---- Divider ---- */}
        <View style={styles.divider} />

        {/* ---- Poster Info Section ---- */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>发布者信息</Text>
          <View style={styles.posterRow}>
            <Avatar name={job.poster.name} size={44} />
            <View style={styles.posterInfo}>
              <Text style={styles.posterInfoName}>{job.poster.name}</Text>
              <Text style={styles.posterInfoCompany}>{job.company}</Text>
            </View>
          </View>
        </View>

        {/* Bottom spacing for bottom bar */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* ---- Bottom Bar ---- */}
      <View style={styles.bottomBar}>
        <Pressable
          style={[
            styles.applyButton,
            applied && styles.applyButtonDisabled,
          ]}
          onPress={handleApply}
          disabled={applied}
        >
          <Ionicons
            name={applied ? 'checkmark-circle' : 'send-outline'}
            size={18}
            color="#FFFFFF"
          />
          <Text style={styles.applyButtonText}>
            {applied ? '已申请' : '立即申请'}
          </Text>
        </Pressable>
        <Pressable
          style={styles.favoriteButton}
          onPress={handleToggleFavorite}
        >
          <Ionicons
            name={favorited ? 'heart' : 'heart-outline'}
            size={22}
            color={favorited ? '#FF6B6B' : '#636E72'}
          />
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
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },

  // ---- Title ----
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
    lineHeight: 30,
  },

  // ---- Company Row ----
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 10,
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
  },
  posterName: {
    fontSize: 12,
    color: '#B2BEC3',
    marginTop: 2,
  },

  // ---- Salary ----
  salaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F8EC',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 16,
    alignSelf: 'flex-start',
  },
  salary: {
    fontSize: 24,
    fontWeight: '700',
    color: '#6BCB77',
    marginLeft: 8,
  },

  // ---- Tags Row ----
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },

  // ---- Info Grid ----
  infoGrid: {
    marginTop: 16,
    gap: 10,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    shadowColor: 'rgba(0,0,0,0.06)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
  },
  infoCardIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCardContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoCardLabel: {
    fontSize: 12,
    color: '#B2BEC3',
    marginBottom: 2,
  },
  infoCardValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
  },

  // ---- Divider ----
  divider: {
    height: 1,
    backgroundColor: '#E8E8EE',
    marginTop: 16,
    marginBottom: 16,
  },

  // ---- Section ----
  section: {
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 10,
  },
  sectionText: {
    fontSize: 14,
    color: '#636E72',
    lineHeight: 22,
  },

  // ---- Poster Info ----
  posterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  posterInfo: {
    flex: 1,
  },
  posterInfoName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3436',
  },
  posterInfoCompany: {
    fontSize: 13,
    color: '#636E72',
    marginTop: 2,
  },

  // ---- Bottom Spacing ----
  bottomSpacing: {
    height: 90,
  },

  // ---- Bottom Bar ----
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E8E8EE',
    gap: 12,
  },
  applyButton: {
    cursor: 'pointer',
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  applyButtonDisabled: {
    backgroundColor: '#B2BEC3',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  favoriteButton: {
    cursor: 'pointer',
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#F0F2F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
