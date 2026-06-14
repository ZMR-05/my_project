import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Modal,
  Dimensions,
  Pressable,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import WebPressable from './WebPressable';

const { height: SCREEN_H } = Dimensions.get('window');

const AVATAR_COLORS = [
  { bg: '#4A90D9', name: '蓝' },
  { bg: '#FF6B6B', name: '红' },
  { bg: '#6BCB77', name: '绿' },
  { bg: '#FF8C42', name: '橙' },
  { bg: '#9B59B6', name: '紫' },
  { bg: '#FFD93D', name: '黄' },
  { bg: '#1ABC9C', name: '青' },
  { bg: '#E74C3C', name: '深红' },
];

const COLLEGES = [
  '计算机学院',
  '电子信息学院',
  '机械工程学院',
  '经济管理学院',
  '外国语学院',
  '土木工程学院',
  '医学院',
  '法学院',
  '艺术学院',
  '体育学院',
  '理学院',
  '文学院',
  '其他',
];

const GRADES = ['大一', '大二', '大三', '大四', '研究生', '博士生'];

export default function EditProfileModal({ visible, user, onSave, onClose }) {
  const [name, setName] = useState(user.name);
  const [selectedColor, setSelectedColor] = useState(user.avatarColor || AVATAR_COLORS[0].bg);
  const [selectedCollege, setSelectedCollege] = useState(user.college);
  const [selectedGrade, setSelectedGrade] = useState(user.grade);

  useEffect(() => {
    if (visible) {
      setName(user.name);
      setSelectedColor(user.avatarColor || AVATAR_COLORS[0].bg);
      setSelectedCollege(user.college);
      setSelectedGrade(user.grade);
    }
  }, [visible, user]);

  const handleSave = () => {
    if (!name.trim()) {
      return;
    }
    onSave({
      ...user,
      name: name.trim(),
      avatarColor: selectedColor,
      college: selectedCollege,
      grade: selectedGrade,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>编辑资料</Text>
            <WebPressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color="#636E72" />
            </WebPressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            {/* Avatar Section */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>头像颜色</Text>
              <View style={styles.avatarPreview}>
                <View style={[styles.avatarCircle, { backgroundColor: selectedColor }]}>
                  <Text style={styles.avatarInitial}>{name.charAt(0) || '用'}</Text>
                </View>
              </View>
              <View style={styles.colorGrid}>
                {AVATAR_COLORS.map((color) => (
                  <WebPressable
                    key={color.bg}
                    style={[
                      styles.colorItem,
                      { backgroundColor: color.bg },
                      selectedColor === color.bg && styles.colorItemSelected,
                    ]}
                    onPress={() => setSelectedColor(color.bg)}
                  >
                    {selectedColor === color.bg && (
                      <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    )}
                  </WebPressable>
                ))}
              </View>
            </View>

            {/* Nickname Section */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>昵称</Text>
              <TextInput
                style={styles.textInput}
                value={name}
                onChangeText={setName}
                placeholder="请输入昵称"
                placeholderTextColor="#B2BEC3"
                maxLength={20}
              />
              <Text style={styles.hint}>{name.length}/20</Text>
            </View>

            {/* College Section */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>学院</Text>
              <View style={styles.chipGrid}>
                {COLLEGES.map((college) => (
                  <WebPressable
                    key={college}
                    style={[
                      styles.chip,
                      selectedCollege === college && styles.chipSelected,
                    ]}
                    onPress={() => setSelectedCollege(college)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedCollege === college && styles.chipTextSelected,
                      ]}
                    >
                      {college}
                    </Text>
                  </WebPressable>
                ))}
              </View>
            </View>

            {/* Grade Section */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>年级</Text>
              <View style={styles.chipGrid}>
                {GRADES.map((grade) => (
                  <WebPressable
                    key={grade}
                    style={[
                      styles.chip,
                      selectedGrade === grade && styles.chipSelected,
                    ]}
                    onPress={() => setSelectedGrade(grade)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedGrade === grade && styles.chipTextSelected,
                      ]}
                    >
                      {grade}
                    </Text>
                  </WebPressable>
                ))}
              </View>
            </View>

            {/* Bottom spacing */}
            <View style={{ height: 20 }} />
          </ScrollView>

          {/* Footer Save Button */}
          <View style={styles.footer}>
            <WebPressable
              style={[styles.saveBtn, !name.trim() && styles.saveBtnDisabled]}
              onPress={handleSave}
            >
              <Text style={styles.saveBtnText}>保存修改</Text>
            </WebPressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_H * 0.88,
    paddingBottom: 0,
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
    paddingTop: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3436',
    marginBottom: 12,
  },
  avatarPreview: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorItem: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 8,
  },
  colorItemSelected: {
    borderWidth: 3,
    borderColor: '#2D3436',
  },
  textInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E8E8EE',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#2D3436',
    backgroundColor: '#F8F9FE',
  },
  hint: {
    fontSize: 12,
    color: '#B2BEC3',
    marginTop: 6,
    textAlign: 'right',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F0F0F0',
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E8E8EE',
  },
  chipSelected: {
    backgroundColor: '#4A90D9',
    borderColor: '#4A90D9',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#636E72',
  },
  chipTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 0.5,
    borderTopColor: '#E8E8EE',
  },
  saveBtn: {
    backgroundColor: '#4A90D9',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    backgroundColor: '#C0C5D0',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
