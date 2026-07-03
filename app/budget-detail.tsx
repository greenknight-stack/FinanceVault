// Powered by OnSpace.AI
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { useAlert } from '@/template';
import { useTheme } from '@/contexts/ThemeContext';

export default function BudgetDetailScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { categories, budgets, setBudget, deleteBudget, getSpentForCategory } = useFinancial();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const spendableCategories = categories.filter(c => c.id !== 'income');

  const handleSave = (catId: string) => {
    const amt = parseFloat(editValue);
    if (isNaN(amt) || amt <= 0) { showAlert('Invalid Amount', 'Please enter a valid budget limit.'); return; }
    setBudget(catId, amt);
    setEditingId(null); setEditValue('');
  };

  const handleDelete = (catId: string, name: string) => {
    showAlert('Remove Budget', `Remove budget limit for "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteBudget(catId) },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.modalHeader, { borderBottomColor: C.border }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="close" size={24} color={C.textSecondary} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: C.textPrimary }]}>Manage Budgets</Text>
          <TouchableOpacity style={[styles.newCatBtn, { backgroundColor: C.primaryDim, borderColor: C.primary + '50' }]} onPress={() => router.push('/add-category')}>
            <MaterialIcons name="add" size={15} color={C.primaryLight} />
            <Text style={[{ fontSize: FontSize.xs, fontWeight: FontWeight.semibold, color: C.primaryLight }]}>Category</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <Text style={[styles.helpText, { color: C.textSecondary }]}>
            Set monthly spending limits for each category. Tap a category to set or update its budget.
          </Text>

          {spendableCategories.map(cat => {
            const budget = budgets.find(b => b.categoryId === cat.id);
            const spent = getSpentForCategory(cat.id);
            const pct = budget ? Math.min(spent / budget.limit, 1) : 0;
            const isEditing = editingId === cat.id;

            return (
              <View key={cat.id} style={[styles.catCard, { backgroundColor: C.bgCard, borderColor: C.border }]}>
                <View style={styles.catTop}>
                  <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
                    <MaterialIcons name={cat.icon as any} size={20} color={cat.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[{ fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: C.textPrimary, marginBottom: 2 }]}>{cat.name}</Text>
                    <Text style={{ fontSize: FontSize.xs, color: C.textMuted }}>${spent.toFixed(2)} spent this month</Text>
                  </View>
                  {budget ? (
                    <View style={{ flexDirection: 'row', gap: 4 }}>
                      <TouchableOpacity style={{ padding: 6 }} onPress={() => { setEditingId(cat.id); setEditValue(budget.limit.toString()); }}>
                        <MaterialIcons name="edit" size={18} color={C.primaryLight} />
                      </TouchableOpacity>
                      <TouchableOpacity style={{ padding: 6 }} onPress={() => handleDelete(cat.id, cat.name)}>
                        <MaterialIcons name="delete-outline" size={18} color={C.expense} />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity style={[styles.setBtn, { backgroundColor: C.primaryDim, borderColor: C.primary }]} onPress={() => { setEditingId(cat.id); setEditValue(''); }}>
                      <Text style={{ fontSize: FontSize.xs, color: C.primaryLight, fontWeight: FontWeight.semibold }}>Set Limit</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {budget && !isEditing && (
                  <>
                    <View style={[styles.progressBg, { backgroundColor: C.bgOverlay }]}>
                      <View style={[styles.progressFill, {
                        width: `${pct * 100}%` as any,
                        backgroundColor: pct > 0.9 ? C.expense : pct > 0.7 ? C.warning : cat.color,
                      }]} />
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: FontSize.xs, color: C.textMuted }}>Limit: ${budget.limit.toFixed(2)}</Text>
                      <Text style={{ fontSize: FontSize.xs, color: pct > 1 ? C.expense : C.textMuted, fontWeight: FontWeight.medium }}>{Math.round(pct * 100)}%</Text>
                    </View>
                  </>
                )}

                {isEditing && (
                  <View style={[styles.editRow, { backgroundColor: C.bgOverlay, borderColor: C.primary }]}>
                    <Text style={{ fontSize: FontSize.lg, color: C.textSecondary, fontWeight: FontWeight.medium }}>$</Text>
                    <TextInput
                      style={{ flex: 1, fontSize: FontSize.base, color: C.textPrimary, fontWeight: FontWeight.medium }}
                      value={editValue} onChangeText={setEditValue} placeholder="Enter limit"
                      placeholderTextColor={C.textMuted} keyboardType="decimal-pad" autoFocus selectionColor={C.primary}
                    />
                    <TouchableOpacity style={[styles.saveBtn, { backgroundColor: C.primary }]} onPress={() => handleSave(cat.id)}>
                      <Text style={{ fontSize: FontSize.sm, color: '#FFFFFF', fontWeight: FontWeight.bold }}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ padding: 4 }} onPress={() => setEditingId(null)}>
                      <MaterialIcons name="close" size={18} color={C.textMuted} />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, borderBottomWidth: 1 },
  modalTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  newCatBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: Radius.full, paddingHorizontal: Spacing.sm, paddingVertical: 5, borderWidth: 1 },
  content: { padding: Spacing.base },
  helpText: { fontSize: FontSize.sm, lineHeight: 22, marginBottom: Spacing.xl },
  catCard: { borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1 },
  catTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
  catIcon: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  setBtn: { borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: 6, borderWidth: 1 },
  progressBg: { height: 6, borderRadius: 3, overflow: 'hidden', marginBottom: Spacing.sm },
  progressFill: { height: '100%', borderRadius: 3 },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: Radius.md, padding: Spacing.sm, borderWidth: 1 },
  saveBtn: { borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: 6 },
});
