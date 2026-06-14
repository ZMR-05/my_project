"""
Generate all remaining 9 screen files with correct Pressable conversions.
"""
import os

base = r'C:\Users\zmr\AppData\Roaming\TRAE SOLO CN\ModularData\ai-agent\work-mode-projects\6a2155c0241bf4738df2f09c\campus-app\src'

def w(rel, content):
    with open(os.path.join(base, rel), 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'Written: {rel}')

# ============================================================
# PostScreen.js
# ============================================================
w(r'screens\PostScreen.js', r"""import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  TextInput,
  Image,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const POST_TYPES = [
  { id: 'express', label: '快递代拿', icon: 'cube-outline', color: '#4A90D9' },
  { id: 'secondhand', label: '二手转卖', icon: 'cart-outline', color: '#FF6B6B' },
  { id: 'carpool', label: '拼车出行', icon: 'car-outline', color: '#6BCB77' },
  { id: 'lostfound', label: '失物招领', icon: 'search-outline', color: '#9B59B6' },
  { id: 'job', label: '兼职招聘', icon: 'briefcase-outline', color: '#FFD93D' },
];

const TAG_OPTIONS = ['急', '优惠', '限女生', '限男生', '可议价', '全新', '九成新'];

export default function PostScreen({ route, navigation }) {
  const { addExpressOrder, addSecondHandItem, addCarpoolPost, addLostFoundPost, addJobPost, user } = useApp();
  const initialType = route.params?.type || 'express';
  const [selectedType, setSelectedType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [images, setImages] = useState([]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePublish = () => {
    if (!title.trim()) {
      Alert.alert('提示', '请输入标题');
      return;
    }
    if (!description.trim()) {
      Alert.alert('提示', '请输入描述');
      return;
    }

    const postData = {
      title: title.trim(),
      description: description.trim(),
      price: price || '0',
      tags: selectedTags,
      images,
      poster: user,
      time: '刚刚',
    };

    switch (selectedType) {
      case 'express':
        addExpressOrder({ ...postData, pickupCode: 'SF' + Math.random().toString(36).substring(2, 8).toUpperCase(), courier: '顺丰速运', size: '中件', location: '南门快递站', deadline: '今天 18:00' });
        break;
      case 'secondhand':
        addSecondHandItem({ ...postData, originalPrice: (parseFloat(price || '0') * 1.5).toFixed(0), category: '数码', seller: user });
        break;
      case 'carpool':
        addCarpoolPost({ ...postData, from: '校门口', to: '市中心', departureTime: '明天 08:00', seats: 3, currentPassengers: 0, pricePerSeat: parseFloat(price || '10') });
        break;
      case 'lostfound':
        addLostFoundPost({ ...postData, type: 'lost', category: '证件', location: '图书馆', date: '今天', contact: user.name, contactInfo: user.phone || '未填写' });
        break;
      case 'job':
        addJobPost({ ...postData, company: '校内商家', salary: price || '面议', location: '校内', requirements: '无特殊要求', contact: user.name, contactInfo: user.phone || '未填写' });
        break;
    }

    Alert.alert('发布成功', '您的信息已成功发布！', [
      { text: '确定', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.closeButton, pressed && { opacity: 0.7 }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="close" size={24} color="#2D3436" />
          </Pressable>
          <Text style={styles.headerTitle}>发布信息</Text>
          <Pressable
            style={({ pressed }) => [styles.submitButton, pressed && { opacity: 0.7 }]}
            onPress={handlePublish}
          >
            <Text style={styles.submitButtonText}>发布</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* ---- Post Type Selection ---- */}
          <Text style={styles.sectionTitle}>选择类型</Text>
          <View style={styles.typeGrid}>
            {POST_TYPES.map((type) => (
              <Pressable
                key={type.id}
                style={({ pressed }) => [
                  styles.typeCard,
                  selectedType === type.id && { backgroundColor: type.color + '15', borderColor: type.color },
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => setSelectedType(type.id)}
              >
                <Ionicons name={type.icon} size={28} color={selectedType === type.id ? type.color : '#636E72'} />
                <Text style={[styles.typeLabel, selectedType === type.id && { color: type.color }]}>
                  {type.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* ---- Title Input ---- */}
          <Text style={styles.sectionTitle}>标题</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="请输入标题..."
            placeholderTextColor="#B2BEC3"
            value={title}
            onChangeText={setTitle}
            maxLength={50}
          />
          <Text style={styles.charCount}>{title.length}/50</Text>

          {/* ---- Description ---- */}
          <Text style={styles.sectionTitle}>详细描述</Text>
          <TextInput
            style={styles.descriptionInput}
            placeholder="请详细描述..."
            placeholderTextColor="#B2BEC3"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* ---- Price ---- */}
          <Text style={styles.sectionTitle}>价格</Text>
          <View style={styles.priceInputContainer}>
            <Text style={styles.priceSymbol}>¥</Text>
            <TextInput
              style={styles.priceInput}
              placeholder="0.00"
              placeholderTextColor="#B2BEC3"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
            />
          </View>

          {/* ---- Tags ---- */}
          <Text style={styles.sectionTitle}>标签</Text>
          <View style={styles.tagContainer}>
            {TAG_OPTIONS.map((tag) => (
              <Pressable
                key={tag}
                style={({ pressed }) => [
                  styles.chip,
                  selectedTags.includes(tag) && styles.chipSelected,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => toggleTag(tag)}
              >
                <Text style={[styles.chipText, selectedTags.includes(tag) && styles.chipTextSelected]}>
                  {tag}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* ---- Images ---- */}
          <Text style={styles.sectionTitle}>图片</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
            {images.map((img, index) => (
              <View key={index} style={styles.imageSlot}>
                <Image source={{ uri: img }} style={styles.imagePreview} />
                <Pressable
                  style={({ pressed }) => [styles.closeButtonSmall, pressed && { opacity: 0.7 }]}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close" size={16} color="#FFFFFF" />
                </Pressable>
              </View>
            ))}
            <Pressable
              style={({ pressed }) => [styles.imageSlot, styles.imageSlotAdd, pressed && { opacity: 0.7 }]}
              onPress={() => Alert.alert('提示', '图片上传功能开发中')}
            >
              <Ionicons name="camera-outline" size={28} color="#B2BEC3" />
              <Text style={styles.addImageText}>添加图片</Text>
            </Pressable>
          </ScrollView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FE',
  },
  keyboardAvoid: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8EE',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3436',
  },
  closeButton: {
    cursor: 'pointer',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    cursor: 'pointer',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#4A90D9',
    borderRadius: 20,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 8,
    marginTop: 16,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeCard: {
    cursor: 'pointer',
    width: '30%',
    aspectRatio: 1,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E8E8EE',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#636E72',
  },
  titleInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#2D3436',
    borderWidth: 1,
    borderColor: '#E8E8EE',
  },
  charCount: {
    fontSize: 12,
    color: '#B2BEC3',
    textAlign: 'right',
    marginTop: 4,
  },
  descriptionInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#2D3436',
    borderWidth: 1,
    borderColor: '#E8E8EE',
    minHeight: 100,
  },
  priceInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E8E8EE',
  },
  priceSymbol: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FF6B6B',
    marginRight: 8,
  },
  priceInput: {
    flex: 1,
    fontSize: 20,
    color: '#2D3436',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    cursor: 'pointer',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F0F2F5',
    borderWidth: 1,
    borderColor: '#E8E8EE',
  },
  chipSelected: {
    backgroundColor: '#4A90D9',
    borderColor: '#4A90D9',
  },
  chipText: {
    fontSize: 13,
    color: '#636E72',
    fontWeight: '500',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  imageScroll: {
    marginTop: 8,
  },
  imageSlot: {
    cursor: 'pointer',
    width: 100,
    height: 100,
    borderRadius: 12,
    marginRight: 10,
    overflow: 'hidden',
  },
  imageSlotAdd: {
    backgroundColor: '#F0F2F5',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8E8EE',
    borderStyle: 'dashed',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  closeButtonSmall: {
    cursor: 'pointer',
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addImageText: {
    fontSize: 12,
    color: '#B2BEC3',
    marginTop: 4,
  },
});
""")

print('PostScreen done!')
