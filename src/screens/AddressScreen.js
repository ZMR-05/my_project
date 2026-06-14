import React, { useState, useCallback, memo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
  TextInput,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const { height: SCREEN_H } = Dimensions.get('window');

const AddressItem = memo(function AddressItem({ address, isDefault, onEdit, onDelete, onSetDefault }) {
  return (
    <View style={styles.addressCard}>
      <View style={styles.addressHeader}>
        <View style={styles.nameRow}>
          <Text style={styles.nameText}>{address.name}</Text>
          <Text style={styles.phoneText}>{address.phone}</Text>
          {isDefault && (
            <View style={styles.defaultBadge}>
              <Text style={styles.defaultText}>默认</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.addressBody}>
        <Text style={styles.addressText}>{address.fullAddress}</Text>
        {address.detail && <Text style={styles.detailText}>{address.detail}</Text>}
      </View>

      <View style={styles.addressActions}>
        <Pressable style={styles.actionButton} onPress={() => onSetDefault(address.id)}>
          <Ionicons
            name={isDefault ? 'radio-button-on' : 'radio-button-off'}
            size={18}
            color={isDefault ? '#4A90D9' : '#B2BEC3'}
          />
          <Text style={[styles.actionText, isDefault && styles.actionTextActive]}>
            设为默认
          </Text>
        </Pressable>

        <View style={styles.rightActions}>
          <Pressable style={styles.actionButton} onPress={() => onEdit(address)}>
            <Ionicons name="create-outline" size={18} color="#636E72" />
            <Text style={styles.actionText}>编辑</Text>
          </Pressable>
          <Pressable style={styles.actionButton} onPress={() => onDelete(address.id)}>
            <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
            <Text style={[styles.actionText, { color: '#FF6B6B' }]}>删除</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
});

function AddressFormModal({ visible, onClose, onSave, initialData }) {
  const [name, setName] = useState(initialData?.name || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [fullAddress, setFullAddress] = useState(initialData?.fullAddress || '');
  const [detail, setDetail] = useState(initialData?.detail || '');

  const handleSave = useCallback(() => {
    if (!name.trim() || !phone.trim() || !fullAddress.trim()) {
      Alert.alert('提示', '请填写完整信息');
      return;
    }
    onSave({
      id: initialData?.id || `addr_${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      fullAddress: fullAddress.trim(),
      detail: detail.trim(),
    });
    onClose();
  }, [name, phone, fullAddress, detail, initialData, onSave, onClose]);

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
            <Text style={modalStyles.headerTitle}>
              {initialData ? '编辑地址' : '添加地址'}
            </Text>
            <Pressable onPress={onClose} style={modalStyles.closeBtn}>
              <Ionicons name="close" size={22} color="#636E72" />
            </Pressable>
          </View>

          <View style={modalStyles.form}>
            <View style={modalStyles.inputGroup}>
              <Text style={modalStyles.label}>联系人</Text>
              <TextInput
                style={modalStyles.input}
                value={name}
                onChangeText={setName}
                placeholder="请输入联系人姓名"
                placeholderTextColor="#B2BEC3"
              />
            </View>

            <View style={modalStyles.inputGroup}>
              <Text style={modalStyles.label}>手机号</Text>
              <TextInput
                style={modalStyles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="请输入手机号"
                placeholderTextColor="#B2BEC3"
                keyboardType="phone-pad"
                maxLength={11}
              />
            </View>

            <View style={modalStyles.inputGroup}>
              <Text style={modalStyles.label}>地址</Text>
              <TextInput
                style={modalStyles.input}
                value={fullAddress}
                onChangeText={setFullAddress}
                placeholder="如：大学城校区 3号楼"
                placeholderTextColor="#B2BEC3"
              />
            </View>

            <View style={modalStyles.inputGroup}>
              <Text style={modalStyles.label}>门牌号/详细地址</Text>
              <TextInput
                style={modalStyles.input}
                value={detail}
                onChangeText={setDetail}
                placeholder="如：502室"
                placeholderTextColor="#B2BEC3"
              />
            </View>
          </View>

          <Pressable style={modalStyles.saveButton} onPress={handleSave}>
            <Text style={modalStyles.saveButtonText}>保存</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

export default function AddressScreen({ navigation }) {
  const { addresses, setAddresses, defaultAddressId, setDefaultAddressId } = useApp();
  const [formVisible, setFormVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const handleAdd = useCallback(() => {
    setEditingAddress(null);
    setFormVisible(true);
  }, []);

  const handleEdit = useCallback((address) => {
    setEditingAddress(address);
    setFormVisible(true);
  }, []);

  const handleSave = useCallback((address) => {
    setAddresses(prev => {
      const exists = prev.find(a => a.id === address.id);
      const newAddresses = exists
        ? prev.map(a => a.id === address.id ? address : a)
        : [...prev, address];
      
      // 如果是第一个地址，设为默认
      if (newAddresses.length === 1) {
        setDefaultAddressId(address.id);
      }
      
      return newAddresses;
    });
  }, [setAddresses, setDefaultAddressId]);

  const handleDelete = useCallback((addressId) => {
    Alert.alert(
      '删除地址',
      '确定要删除这个地址吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            setAddresses(prev => prev.filter(a => a.id !== addressId));
            if (defaultAddressId === addressId) {
              const remaining = addresses.filter(a => a.id !== addressId);
              setDefaultAddressId(remaining.length > 0 ? remaining[0].id : null);
            }
          },
        },
      ]
    );
  }, [setAddresses, defaultAddressId, addresses, setDefaultAddressId]);

  const handleSetDefault = useCallback((addressId) => {
    setDefaultAddressId(addressId);
  }, [setDefaultAddressId]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#2D3436" />
        </Pressable>
        <Text style={styles.headerTitle}>地址管理</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Address List */}
      {addresses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="location-outline" size={64} color="#E8E8EE" />
          <Text style={styles.emptyTitle}>暂无地址</Text>
          <Text style={styles.emptySubtitle}>添加地址方便下单配送</Text>
        </View>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <AddressItem
              address={item}
              isDefault={item.id === defaultAddressId}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add Button */}
      <View style={styles.footer}>
        <Pressable style={styles.addButton} onPress={handleAdd}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>添加新地址</Text>
        </Pressable>
      </View>

      {/* Form Modal */}
      <AddressFormModal
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        onSave={handleSave}
        initialData={editingAddress}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F5',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#F8F9FE',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  placeholder: {
    width: 40,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  addressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  addressHeader: {
    marginBottom: 10,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  phoneText: {
    fontSize: 14,
    color: '#8B92A8',
    fontWeight: '500',
  },
  defaultBadge: {
    backgroundColor: '#4A90D9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  defaultText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  addressBody: {
    marginBottom: 14,
  },
  addressText: {
    fontSize: 15,
    color: '#2D3436',
    lineHeight: 22,
    fontWeight: '500',
  },
  detailText: {
    fontSize: 13,
    color: '#8B92A8',
    marginTop: 4,
    fontWeight: '500',
  },
  addressActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 0.5,
    borderTopColor: '#F5F6FA',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    padding: 5,
  },
  rightActions: {
    flexDirection: 'row',
    gap: 16,
  },
  actionText: {
    fontSize: 13,
    color: '#8B92A8',
    fontWeight: '500',
  },
  actionTextActive: {
    color: '#4A90D9',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#C0C5D0',
    marginTop: 8,
    fontWeight: '500',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0.5,
    borderTopColor: '#F0F0F5',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90D9',
    paddingVertical: 15,
    borderRadius: 14,
    gap: 8,
    shadowColor: '#4A90D9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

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
    maxHeight: SCREEN_H * 0.8,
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
  form: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2D3436',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E8E8EE',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: '#2D3436',
  },
  saveButton: {
    backgroundColor: '#4A90D9',
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
