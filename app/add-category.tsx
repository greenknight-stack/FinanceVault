// Powered by OnSpace.AI
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius, CATEGORY_COLORS, CATEGORY_ICONS } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { useAlert } from '@/template';
import { useTheme } from '@/contexts/ThemeContext';

export default function AddCategoryScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { addCategory, categories } = useFinancial();

  const [name, setName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(CATEGORY_ICONS[0]);
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);

  const handleSave = () => {
    if (!name.trim()) { showAlert('Missing Name', 'Please enter a category name.'); return; }
    if (categories.find(c => c.name.toLowerCase() === name.trim().toLowerCase())) {
      showAlert('Duplicate', 'A category with this name already exists.'); return;
    }
    addCategory({ name: name.trim(), icon: selectedIcon, color: selectedColor });
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.modalHeader, { borderBottomColor: C.border }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="close" size={24} color={C.textSecondary} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: C.textPrimary }]}>New Category</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveText, { color: C.primaryLight }]}>Save</Text>
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.previewRow}>
            <View style={[styles.previewIcon, { backgroundColor: selectedColor + '20' }]}>
              <MaterialIcons name={selectedIcon as any} size={36} color={selectedColor} />
            </View>
            <Text style={[styles.previewName, { color: C.textPrimary }]}>{name || 'Category Name'}</Text>
          </View>

          <Text style={[styles.label, { color: C.textSecondary }]}>Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]}
            value={name} onChangeText={setName} placeholder="e.g. Subscriptions, Pets, Baby"
            placeholderTextColor={C.textMuted} selectionColor={C.primary} autoFocus
          />

          <Text style={[styles.label, { color: C.textSecondary }]}>Icon</Text>
          <View style={styles.iconGrid}>
            {CATEGORY_ICONS.map(icon => (
              <TouchableOpacity key={icon}
                style={[styles.iconBtn, { backgroundColor: C.bgCard, borderColor: C.border }, selectedIcon === icon && { backgroundColor: selectedColor + '30', borderColor: selectedColor }]}
                onPress={() => setSelectedIcon(icon)}
              >
                <MaterialIcons name={icon as any} size={24} color={selectedIcon === icon ? selectedColor : C.textMuted} />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: C.textSecondary }]}>Color</Text>
          <View style={styles.colorGrid}>
            {CATEGORY_COLORS.map(color => (
              <TouchableOpacity key={color} style={[styles.colorDot, { backgroundColor: color }, selectedColor === color && styles.colorDotSelected]} onPress={() => setSelectedColor(color)}>
                {selectedColor === color && <MaterialIcons name="check" size={16} color="#FFFFFF" />}
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, borderBottomWidth: 1 },
  modalTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  saveText: { fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  content: { padding: Spacing.base },
  previewRow: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.md },
  previewIcon: { width: 80, height: 80, borderRadius: Radius.xxl, alignItems: 'center', justifyContent: 'center' },
  previewName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, marginBottom: Spacing.sm },
  input: { borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base, borderWidth: 1, marginBottom: Spacing.xl },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.xl },
  iconBtn: { width: 52, height: 52, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
  colorDot: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  colorDotSelected: { borderWidth: 3, borderColor: '#FFFFFF' },
});
