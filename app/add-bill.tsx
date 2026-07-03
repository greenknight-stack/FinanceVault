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

export default function AddBillScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { addBill, categories } = useFinancial();

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDay, setDueDay] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('utilities');
  const [isAutoPay, setIsAutoPay] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('bolt');
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);

  const handleSave = () => {
    if (!name.trim() || !amount || !dueDay) { showAlert('Missing Info', 'Please fill in name, amount, and due day.'); return; }
    const day = parseInt(dueDay);
    if (isNaN(day) || day < 1 || day > 31) { showAlert('Invalid Day', 'Due day must be between 1 and 31.'); return; }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) { showAlert('Invalid Amount', 'Please enter a valid amount.'); return; }
    addBill({ name: name.trim(), amount: amt, dueDay: day, categoryId: selectedCategory, isAutoPay, icon: selectedIcon, color: selectedColor });
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.modalHeader, { borderBottomColor: C.border }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="close" size={24} color={C.textSecondary} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: C.textPrimary }]}>Add Recurring Bill</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveText, { color: C.primaryLight }]}>Save</Text>
          </TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={[styles.previewCard, { backgroundColor: C.bgCard, borderColor: selectedColor + '40' }]}>
            <View style={[styles.previewIcon, { backgroundColor: selectedColor + '20' }]}>
              <MaterialIcons name={selectedIcon as any} size={32} color={selectedColor} />
            </View>
            <Text style={[styles.previewName, { color: C.textPrimary }]}>{name || 'Bill Name'}</Text>
            <Text style={[styles.previewAmount, { color: C.textPrimary }]}>${amount || '0.00'}/mo</Text>
            <Text style={{ fontSize: FontSize.sm, color: C.textMuted }}>Due day {dueDay || '--'} each month</Text>
          </View>

          <Text style={[styles.label, { color: C.textSecondary }]}>Bill Name</Text>
          <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={name} onChangeText={setName} placeholder="e.g. Netflix, Rent, Electric" placeholderTextColor={C.textMuted} selectionColor={C.primary} />

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: C.textSecondary }]}>Amount ($)</Text>
              <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={amount} onChangeText={setAmount} placeholder="0.00" placeholderTextColor={C.textMuted} keyboardType="decimal-pad" selectionColor={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: C.textSecondary }]}>Due Day (1-31)</Text>
              <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={dueDay} onChangeText={setDueDay} placeholder="e.g. 15" placeholderTextColor={C.textMuted} keyboardType="number-pad" selectionColor={C.primary} />
            </View>
          </View>

          <TouchableOpacity style={[styles.toggleRow, { backgroundColor: C.bgCard, borderColor: C.border }]} onPress={() => setIsAutoPay(v => !v)}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.md }}>
              <MaterialIcons name="autorenew" size={20} color={C.primaryLight} />
              <View>
                <Text style={[styles.modalTitle, { fontSize: FontSize.sm, color: C.textPrimary }]}>Auto Pay</Text>
                <Text style={{ fontSize: FontSize.xs, color: C.textMuted }}>Bill is automatically paid each month</Text>
              </View>
            </View>
            <View style={[styles.toggle, { backgroundColor: C.bgOverlay }, isAutoPay && { backgroundColor: C.primary }]}>
              <View style={[styles.toggleKnob, { backgroundColor: C.textMuted }, isAutoPay && { backgroundColor: C.white, alignSelf: 'flex-end' }]} />
            </View>
          </TouchableOpacity>

          <Text style={[styles.label, { color: C.textSecondary }]}>Category</Text>
          <View style={styles.chipGrid}>
            {categories.filter(c => c.id !== 'income').map(cat => (
              <TouchableOpacity key={cat.id}
                style={[styles.chip, { backgroundColor: C.bgCard, borderColor: C.border }, selectedCategory === cat.id && { backgroundColor: cat.color + '30', borderColor: cat.color }]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[{ fontSize: FontSize.xs, color: C.textSecondary, fontWeight: FontWeight.medium }, selectedCategory === cat.id && { color: cat.color }]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: C.textSecondary }]}>Icon</Text>
          <View style={styles.chipGrid}>
            {CATEGORY_ICONS.map(icon => (
              <TouchableOpacity key={icon}
                style={[styles.iconBtn, { backgroundColor: C.bgCard, borderColor: C.border }, selectedIcon === icon && { backgroundColor: selectedColor + '30', borderColor: selectedColor }]}
                onPress={() => setSelectedIcon(icon)}
              >
                <MaterialIcons name={icon as any} size={22} color={selectedIcon === icon ? selectedColor : C.textMuted} />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: C.textSecondary }]}>Color</Text>
          <View style={styles.colorGrid}>
            {CATEGORY_COLORS.map(color => (
              <TouchableOpacity key={color} style={[styles.colorDot, { backgroundColor: color }, selectedColor === color && styles.colorDotSelected]} onPress={() => setSelectedColor(color)}>
                {selectedColor === color && <MaterialIcons name="check" size={14} color={C.white} />}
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
  previewCard: { alignItems: 'center', borderRadius: Radius.xl, padding: Spacing.xl, marginBottom: Spacing.xl, borderWidth: 1 },
  previewIcon: { width: 64, height: 64, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  previewName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, marginBottom: 4 },
  previewAmount: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, marginBottom: 4 },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, marginBottom: Spacing.sm },
  input: { borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base, borderWidth: 1, marginBottom: Spacing.lg },
  row2: { flexDirection: 'row', gap: Spacing.md },
  toggleRow: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.lg, borderWidth: 1 },
  toggle: { width: 44, height: 24, borderRadius: 12, justifyContent: 'center', paddingHorizontal: 2 },
  toggleKnob: { width: 20, height: 20, borderRadius: 10 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 1 },
  iconBtn: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.lg },
  colorDot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  colorDotSelected: { borderWidth: 3, borderColor: '#FFFFFF' },
});
