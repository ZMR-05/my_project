import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Tag } from '../../components/Tag';

// ---- Category tag color mapping ----
const CATEGORY_TAG_COLOR = {
  '通知公告': 'red',
  '校园活动': 'green',
  '学术讲座': 'purple',
};

export default function NewsDetailScreen({ route, navigation }) {
  const { newsItem } = route.params;
  const [isFavorited, setIsFavorited] = useState(false);

  const tagColor = CATEGORY_TAG_COLOR[newsItem.category] || 'blue';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* ---- Category Tag ---- */}
        <Tag text={newsItem.category} color={tagColor} />

        {/* ---- Title ---- */}
        <Text style={styles.title}>{newsItem.title}</Text>

        {/* ---- Meta Row ---- */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={14} color="#B2BEC3" />
            <Text style={styles.metaText}>{newsItem.date}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="eye-outline" size={14} color="#B2BEC3" />
            <Text style={styles.metaText}>{newsItem.views} 次阅读</Text>
          </View>
        </View>

        {/* ---- Divider ---- */}
        <View style={styles.divider} />

        {/* ---- Content ---- */}
        <Text style={styles.contentText}>{newsItem.content}</Text>

        {/* Bottom spacing for bottom bar */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* ---- Bottom Bar ---- */}
      <View style={styles.bottomBar}>
        <Pressable
          style={({ pressed }) => [styles.bottomButton, pressed && { opacity: 0.7 }]}
          onPress={() => setIsFavorited(!isFavorited)}
        >
          <Ionicons
            name={isFavorited ? 'heart' : 'heart-outline'}
            size={22}
            color={isFavorited ? '#FF6B6B' : '#636E72'}
          />
          <Text style={[
            styles.bottomButtonText,
            isFavorited && { color: '#FF6B6B' },
          ]}>
            收藏
          </Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.bottomButton, pressed && { opacity: 0.7 }]}>
          <Ionicons name="share-social-outline" size={22} color="#636E72" />
          <Text style={styles.bottomButtonText}>分享</Text>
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
    marginTop: 12,
  },

  // ---- Meta Row ----
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13,
    color: '#B2BEC3',
    marginLeft: 4,
  },

  // ---- Divider ----
  divider: {
    height: 1,
    backgroundColor: '#E8E8EE',
    marginTop: 16,
    marginBottom: 16,
  },

  // ---- Content Text ----
  contentText: {
    fontSize: 15,
    color: '#2D3436',
    lineHeight: 26,
    letterSpacing: 0.3,
  },

  // ---- Bottom Spacing ----
  bottomSpacing: {
    height: 80,
  },

  // ---- Bottom Bar ----
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E8E8EE',
    paddingVertical: 12,
    paddingBottom: 20,
  },
  bottomButton: {
    cursor: 'pointer',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bottomButtonText: {
    fontSize: 14,
    color: '#636E72',
    fontWeight: '500',
  },
});
