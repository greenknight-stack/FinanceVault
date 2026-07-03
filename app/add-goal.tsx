// Powered by OnSpace.AI
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius, CATEGORY_COLORS } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { useAlert } from '@/template';
import { useTheme } from '@/contexts/ThemeContext';

const GOAL_ICONS = [
  'savings', 'home', 'flight', 'directions-car', 'laptop',
  'school', 'child-care', 'security', 'beach-access', 'celebration',
  'favorite', 'fitness-center', 'local-hospital', 'shopping-bag', 'card-travel',
  'star', 'emoji-events', 'pets', 'music-note', 'camera-alt',
];

export default function AddGoalScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { addSavingsGoal } = useFinancial();

  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState(() => {
    const d = new Date(); d.setMonth(d.getMonth() + 6);
    return d.toISOString().split('T')[0];
  });
  const [selectedIcon, setSelectedIcon] = useState('savings');
  const [selectedColor, setSelectedColor] = useState('#6C5CE7');

  const handleSave = () => {
    if (!name.trim()) { showAlert('Missing Name', 'Please enter a goal name.'); return; }
    const target = parseFloat(targetAmount);
    if (isNaN(target) || target <= 0) { showAlert('Invalid Amount', 'Please enter a valid target amount.'); return; }
    const current = parseFloat(currentAmount) || 0;
    if (current < 0 || current > target) { showAlert('Invalid Amount', 'Current savings cannot exceed the target.'); return; }
    if (!deadline.match(/^\d{4}-\d{2}-\d{2}$/)) { showAlert('Invalid Date', 'Please enter a valid deadline (YYYY-MM-DD).'); return; }
    addSavingsGoal({ name: name.trim(), targetAmount: target, currentAmount: current, deadline, icon: selectedIcon, color: selectedColor });
    router.back();
  };

  const pct = parseFloat(targetAmount) > 0 && parseFloat(currentAmount) >= 0
    ? Math.min(parseFloat(currentAmount) / parseFloat(targetAmount), 1) : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.modalHeader, { borderBottomColor: C.border }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="close" size={24} color={C.textSecondary} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: C.textPrimary }]}>New Savings Goal</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveText, { color: C.primaryLight }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={[styles.previewCard, { backgroundColor: C.bgCard, borderColor: selectedColor + '50' }]}>
            <View style={[styles.previewIcon, { backgroundColor: selectedColor + '22' }]}>
              <MaterialIcons name={selectedIcon as any} size={32} color={selectedColor} />
            </View>
            <Text style={[styles.previewName, { color: C.textPrimary }]} numberOfLines={1}>{name || 'Goal Name'}</Text>
            <Text style={[styles.previewAmount, { color: selectedColor }]}>
              {targetAmount ? `$${parseFloat(targetAmount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '$0.00'}
            </Text>
            <View style={[styles.previewProgressBg, { backgroundColor: C.bgOverlay }]}>
              <View style={[styles.previewProgressFill, { width: `${pct * 100}%` as any, backgroundColor: selectedColor }]} />
            </View>
            <Text style={{ fontSize: FontSize.xs, color: C.textMuted }}>{Math.round(pct * 100)}% funded · Due {deadline}</Text>
          </View>

          <Text style={[styles.label, { color: C.textSecondary }]}>Goal Name</Text>
          <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={name} onChangeText={setName} placeholder="e.g. Emergency Fund, Vacation, New Car" placeholderTextColor={C.textMuted} selectionColor={C.primary} />

          <View style={{ flexDirection: 'row', gap: Spacing.md }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: C.textSecondary }]}>Target Amount ($)</Text>
              <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={targetAmount} onChangeText={setTargetAmount} placeholder="0.00" placeholderTextColor={C.textMuted} keyboardType="decimal-pad" selectionColor={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: C.textSecondary }]}>Already Saved ($)</Text>
              <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={currentAmount} onChangeText={setCurrentAmount} placeholder="0.00" placeholderTextColor={C.textMuted} keyboardType="decimal-pad" selectionColor={C.primary} />
            </View>
          </View>

          <Text style={[styles.label, { color: C.textSecondary }]}>Deadline (YYYY-MM-DD)</Text>
          <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={deadline} onChangeText={setDeadline} placeholder="e.g. 2026-12-31" placeholderTextColor={C.textMuted} selectionColor={C.primary} />

          <Text style={[styles.label, { color: C.textSecondary }]}>Icon</Text>
          <View style={styles.iconGrid}>
            {GOAL_ICONS.map(icon => (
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
                {selectedColor === color && <MaterialIcons name="check" size={14} color="#FFFFFF" />}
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
  previewIcon: { width: 72, height: 72, borderRadius: Radius.xl, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  previewName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, marginBottom: 4 },
  previewAmount: { fontSize: FontSize.xxxl, fontWeight: FontWeight.extrabold, marginBottom: Spacing.md },
  previewProgressBg: { width: '100%', height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: Spacing.sm },
  previewProgressFill: { height: '100%', borderRadius: 4 },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, marginBottom: Spacing.sm },
  input: { borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base, borderWidth: 1, marginBottom: Spacing.lg },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  iconBtn: { width: 48, height: 48, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  colorGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.lg },
  colorDot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  colorDotSelected: { borderWidth: 3, borderColor: '#FFFFFF' },
});
