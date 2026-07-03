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

export default function AddTransactionScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { addTransaction, categories, accounts } = useFinancial();

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('food');
  const [selectedAccount, setSelectedAccount] = useState(accounts[0]?.id || 'acc1');
  const [date, setDate] = useState('2026-07-02');

  const filteredCategories = type === 'income'
    ? categories.filter(c => c.id === 'income' || c.id === 'other')
    : categories.filter(c => c.id !== 'income');

  const handleSave = () => {
    if (!description.trim() || !amount) { showAlert('Missing Info', 'Please fill in description and amount.'); return; }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) { showAlert('Invalid Amount', 'Please enter a valid amount.'); return; }
    addTransaction({ description: description.trim(), amount: type === 'expense' ? -amt : amt, categoryId: selectedCategory, accountId: selectedAccount, date });
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.modalHeader, { borderBottomColor: C.border }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="close" size={24} color={C.textSecondary} />
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: C.textPrimary }]}>Add Transaction</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={[styles.saveText, { color: C.primaryLight }]}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={[styles.typeToggle, { backgroundColor: C.bgCard }]}>
            <TouchableOpacity style={[styles.typeBtn, type === 'expense' && { backgroundColor: C.expense }]} onPress={() => { setType('expense'); setSelectedCategory('food'); }}>
              <MaterialIcons name="arrow-upward" size={18} color={type === 'expense' ? '#FFFFFF' : C.textMuted} />
              <Text style={[{ fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: C.textMuted }, type === 'expense' && { color: '#FFFFFF' }]}>Expense</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.typeBtn, type === 'income' && { backgroundColor: C.income }]} onPress={() => { setType('income'); setSelectedCategory('income'); }}>
              <MaterialIcons name="arrow-downward" size={18} color={type === 'income' ? '#FFFFFF' : C.textMuted} />
              <Text style={[{ fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: C.textMuted }, type === 'income' && { color: '#FFFFFF' }]}>Income</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.amountDisplay}>
            <Text style={[styles.amountSymbol, { color: type === 'expense' ? C.expense : C.income }]}>{type === 'expense' ? '-$' : '+$'}</Text>
            <TextInput
              style={[styles.amountInput, { color: type === 'expense' ? C.expense : C.income }]}
              value={amount} onChangeText={setAmount} placeholder="0.00"
              placeholderTextColor={C.textMuted} keyboardType="decimal-pad" selectionColor={C.primary}
            />
          </View>

          <Text style={[styles.label, { color: C.textSecondary }]}>Description</Text>
          <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={description} onChangeText={setDescription} placeholder="What was this for?" placeholderTextColor={C.textMuted} selectionColor={C.primary} />

          <Text style={[styles.label, { color: C.textSecondary }]}>Date</Text>
          <TextInput style={[styles.input, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" placeholderTextColor={C.textMuted} selectionColor={C.primary} />

          {accounts.length > 0 && (
            <>
              <Text style={[styles.label, { color: C.textSecondary }]}>Account</Text>
              <View style={styles.chipRow}>
                {accounts.map(acc => (
                  <TouchableOpacity key={acc.id}
                    style={[styles.chip, { backgroundColor: C.bgCard, borderColor: C.border }, selectedAccount === acc.id && { backgroundColor: acc.color + '30', borderColor: acc.color }]}
                    onPress={() => setSelectedAccount(acc.id)}
                  >
                    <Text style={[{ fontSize: FontSize.sm, color: C.textSecondary, fontWeight: FontWeight.medium }, selectedAccount === acc.id && { color: acc.color }]}>
                      {acc.name} ···{acc.lastFour}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          <Text style={[styles.label, { color: C.textSecondary }]}>Category</Text>
          <View style={styles.chipRow}>
            {filteredCategories.map(cat => (
              <TouchableOpacity key={cat.id}
                style={[styles.catChip, { backgroundColor: C.bgCard, borderColor: C.border }, selectedCategory === cat.id && { backgroundColor: cat.color + '30', borderColor: cat.color }]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <MaterialIcons name={cat.icon as any} size={14} color={selectedCategory === cat.id ? cat.color : C.textMuted} />
                <Text style={[{ fontSize: FontSize.xs, color: C.textSecondary, fontWeight: FontWeight.medium }, selectedCategory === cat.id && { color: cat.color }]}>{cat.name}</Text>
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
  typeToggle: { flexDirection: 'row', borderRadius: Radius.lg, padding: 4, marginBottom: Spacing.xl },
  typeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.md, borderRadius: Radius.md, gap: 6 },
  amountDisplay: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xl, marginBottom: Spacing.xl },
  amountSymbol: { fontSize: FontSize.display, fontWeight: FontWeight.bold },
  amountInput: { fontSize: FontSize.display, fontWeight: FontWeight.extrabold, minWidth: 120 },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, marginBottom: Spacing.sm },
  input: { borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base, borderWidth: 1, marginBottom: Spacing.lg },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.lg },
  chip: { paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: Radius.full, borderWidth: 1 },
});
