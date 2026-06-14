import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { SearchBar } from '../components/SearchBar';
import { Avatar } from '../components/Avatar';
import { Tag } from '../components/Tag';

const FILTERS = ['全部', '校内兼职', '家教', '校外兼职', '线上兼职'];

const TYPE_TAG_COLORS = {
  '校内兼职': 'blue',
  '家教': 'purple',
  '校外兼职': 'yellow',
  '线上兼职': 'green',
};

function FilterPill({ label, isActive, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.filterPill, isActive && styles.filterPillActive, pressed && { opacity: 0.7 }]}
      onPress={onPress}
    >
      <Text style={[styles.filterPillText, isActive && styles.filterPillTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

function JobCard({ item, onPress, isApplied, onApply }) {
  const tagColor = TYPE_TAG_COLORS[item.type] || 'blue';

  return (
    <Card style={styles.card} onPress={() => onPress(item)}>
      {/* Job title */}
      <Text style={styles.jobTitle} numberOfLines={1}>
        {item.title}
      </Text>

      {/* Company / poster row */}
      <View style={styles.companyRow}>
        <Avatar name={item.poster.name} size={22} />
        <Text style={styles.companyName} numberOfLines={1}>
          {item.company}
        </Text>
        <Tag text={item.type} color={tagColor} />
      </View>

      {/* Salary */}
      <View style={styles.salaryRow}>
        <Ionicons name="cash-outline" size={16} color="#6BCB77" />
        <Text style={styles.salary}>{item.salary}</Text>
      </View>

      {/* Work hours */}
      <View style={styles.detailRow}>
        <Ionicons name="time-outline" size={14} color="#636E72" />
        <Text style={styles.detailText}>{item.hours}</Text>
      </View>

      {/* Requirements */}
      <View style={styles.detailRow}>
        <Ionicons name="document-text-outline" size={14} color="#636E72" />
        <Text style={styles.detailText} numberOfLines={2}>
          {item.requirements}
        </Text>
      </View>

      {/* Location */}
      <View style={styles.detailRow}>
        <Ionicons name="location-outline" size={14} color="#636E72" />
        <Text style={styles.detailText} numberOfLines={1}>
          {item.location}
        </Text>
      </View>

      {/* Deadline */}
      <View style={styles.detailRow}>
        <Ionicons name="alarm-outline" size={14} color="#636E72" />
        <Text style={styles.deadlineText}>{item.deadline}</Text>
      </View>

      {/* Tags */}
      {item.tags && item.tags.length > 0 && (
        <View style={styles.tagsRow}>
          {item.tags.map((tag, index) => (
            <Tag key={index} text={tag} color={index % 2 === 0 ? 'green' : 'yellow'} />
          ))}
        </View>
      )}

      {/* Apply button */}
      <Pressable
        style={[
          styles.applyButton,
          isApplied && styles.applyButtonDisabled,
        ]}
        disabled={isApplied}
        onPress={() => onApply(item)}
      >
        <Text
          style={[
            styles.applyButtonText,
            isApplied && styles.applyButtonTextDisabled,
          ]}
        >
          {isApplied ? '已申请' : '立即申请'}
        </Text>
      </Pressable>
    </Card>
  );
}

export default function JobScreen({ navigation }) {
  const [activeFilter, setActiveFilter] = useState('全部');
  const [searchText, setSearchText] = useState('');
  const { partTimeJobs, appliedJobs, applyJob, isAppliedJob } = useApp();

  const filteredJobs = useMemo(() => {
    let jobs = partTimeJobs;

    if (activeFilter !== '全部') {
      jobs = jobs.filter((job) => job.type === activeFilter);
    }

    if (searchText.trim()) {
      const keyword = searchText.trim().toLowerCase();
      jobs = jobs.filter(
        (job) =>
          job.title.toLowerCase().includes(keyword) ||
          job.company.toLowerCase().includes(keyword) ||
          job.requirements.toLowerCase().includes(keyword)
      );
    }

    return jobs;
  }, [activeFilter, searchText, partTimeJobs]);

  const handleJobPress = (job) => {
    navigation.navigate('JobDetail', { job });
  };

  const handleApply = (job) => {
    applyJob(job.id);
    Alert.alert('提示', '申请成功！请等待回复');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>兼职信息</Text>
      </View>

      {/* Search */}
      <SearchBar
        placeholder="搜索兼职岗位..."
        value={searchText}
        onChangeText={setSearchText}
      />

      {/* Filter Row */}
      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {FILTERS.map((filter) => (
            <FilterPill
              key={filter}
              label={filter}
              isActive={activeFilter === filter}
              onPress={() => setActiveFilter(filter)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Job List */}
      <FlatList
        data={filteredJobs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <JobCard
            item={item}
            onPress={handleJobPress}
            isApplied={isAppliedJob(item.id)}
            onApply={handleApply}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={48} color="#B2BEC3" />
            <Text style={styles.emptyText}>暂无相关兼职信息</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D3436',
  },

  // ---- Filter ----
  filterContainer: {
    marginBottom: 8,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterPill: {
    cursor: 'pointer',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F0F2F5',
  },
  filterPillActive: {
    backgroundColor: '#4A90D9',
  },
  filterPillText: {
    fontSize: 13,
    color: '#636E72',
    fontWeight: '500',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },

  // ---- List ----
  listContent: {
    paddingBottom: 40,
  },
  card: {
    marginBottom: 12,
  },

  // ---- Job Card ----
  jobTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3436',
    lineHeight: 24,
    marginBottom: 8,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  companyName: {
    fontSize: 13,
    color: '#636E72',
    marginLeft: 6,
    flex: 1,
  },

  // ---- Salary ----
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: '#E8F8EC',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  salary: {
    fontSize: 20,
    fontWeight: '700',
    color: '#6BCB77',
    marginLeft: 4,
  },

  // ---- Detail Rows ----
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 6,
  },
  detailText: {
    fontSize: 13,
    color: '#636E72',
    marginLeft: 6,
    flex: 1,
    lineHeight: 18,
  },
  deadlineText: {
    fontSize: 13,
    color: '#FF6B6B',
    marginLeft: 6,
  },

  // ---- Tags ----
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },

  // ---- Apply Button ----
  applyButton: {
    cursor: 'pointer',
    backgroundColor: '#4A90D9',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  applyButtonDisabled: {
    backgroundColor: '#B2BEC3',
  },
  applyButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  applyButtonTextDisabled: {
    color: '#FFFFFF',
  },

  // ---- Empty State ----
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 14,
    color: '#B2BEC3',
    marginTop: 12,
  },
});
