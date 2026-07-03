// Powered by OnSpace.AI
import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { useAlert } from '@/template';
import { SavingsGoal } from '@/constants/mockData';
import { useTheme } from '@/contexts/ThemeContext';

function formatCurrency(amount: number): string {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function formatDeadline(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function daysUntil(dateStr: string): number {
  const target = new Date(dateStr + 'T00:00:00');
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
function monthsUntil(dateStr: string): number {
  const target = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  return (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
}

export default function SavingsScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { savingsGoals, deleteSavingsGoal, allocateToGoal } = useFinancial();

  const stats = useMemo(() => {
    const totalSaved = savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
    const totalTarget = savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
    const completed = savingsGoals.filter(g => g.currentAmount >= g.targetAmount).length;
    return { totalSaved, totalTarget, completed };
  }, [savingsGoals]);

  const activeGoals = savingsGoals.filter(g => g.currentAmount < g.targetAmount);
  const completedGoals = savingsGoals.filter(g => g.currentAmount >= g.targetAmount);

  const handleAllocate = (goal: SavingsGoal) => {
    const remaining = goal.targetAmount - goal.currentAmount;
    const options = [50, 100, 200, 500].filter(v => v <= remaining);
    if (options.length === 0) { allocateToGoal(goal.id, remaining); return; }
    showAlert(
      `Add to "${goal.name}"`,
      `Choose an amount to allocate. Remaining: ${formatCurrency(remaining)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        ...options.slice(0, 3).map(amt => ({ text: `+${formatCurrency(amt)}`, onPress: () => allocateToGoal(goal.id, amt) })),
        { text: `Full ${formatCurrency(remaining)}`, onPress: () => allocateToGoal(goal.id, remaining) },
      ]
    );
  };

  const handleDelete = (id: string, name: string) => {
    showAlert('Delete Goal', `Remove "${name}" from your savings goals?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteSavingsGoal(id) },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Spacing.base }}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: C.textPrimary }]}>Savings Goals</Text>
            <Text style={{ fontSize: FontSize.sm, color: C.textMuted, marginTop: 2 }}>{activeGoals.length} active · {stats.completed} completed</Text>
          </View>
          <TouchableOpacity style={[styles.addBtn, { backgroundColor: C.primary }]} onPress={() => router.push('/add-goal')}>
            <MaterialIcons name="add" size={22} color={C.white} />
          </TouchableOpacity>
        </View>

        {/* Summary Card */}
        <View style={[styles.summaryCard, { backgroundColor: C.primary }]}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>Total Saved</Text>
              <Text style={styles.summaryValue}>{formatCurrency(stats.totalSaved)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.summaryLabel}>Total Target</Text>
              <Text style={[styles.summaryValue, { color: 'rgba(255,255,255,0.85)' }]}>{formatCurrency(stats.totalTarget)}</Text>
            </View>
          </View>
          {stats.totalTarget > 0 && (
            <>
              <View style={styles.overallProgress}>
                <View style={[styles.overallProgressFill, { width: `${Math.min(stats.totalSaved / stats.totalTarget, 1) * 100}%` as any }]} />
              </View>
              <Text style={{ fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)', fontWeight: FontWeight.medium }}>
                {Math.round((stats.totalSaved / stats.totalTarget) * 100)}% of all goals funded
              </Text>
            </>
          )}
        </View>

        {/* Active Goals */}
        {activeGoals.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: C.textPrimary }]}>In Progress</Text>
            {activeGoals.map(goal => {
              const pct = goal.targetAmount > 0 ? goal.currentAmount / goal.targetAmount : 0;
              const days = daysUntil(goal.deadline);
              const months = monthsUntil(goal.deadline);
              const isOverdue = days < 0;
              const isUrgent = days >= 0 && days <= 30;
              const remaining = goal.targetAmount - goal.currentAmount;
              const monthlyNeeded = months > 0 ? remaining / months : remaining;
              return (
                <View key={goal.id} style={[styles.goalCard, { backgroundColor: C.bgCard, borderColor: isOverdue ? C.expense + '50' : isUrgent ? C.warning + '50' : C.border }, isOverdue && { backgroundColor: C.dangerDim }]}>
                  <View style={styles.goalTop}>
                    <View style={[styles.goalIcon, { backgroundColor: goal.color + '22' }]}>
                      <MaterialIcons name={goal.icon as any} size={24} color={goal.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.goalName, { color: C.textPrimary }]}>{goal.name}</Text>
                      <Text style={{ fontSize: FontSize.xs, color: isOverdue ? C.expense : isUrgent ? C.warning : C.textSecondary }}>
                        {isOverdue ? `${Math.abs(days)} days overdue` : days === 0 ? 'Due today' : days <= 30 ? `${days} days left` : `Due ${formatDeadline(goal.deadline)}`}
                      </Text>
                    </View>
                    <TouchableOpacity style={{ padding: 4 }} onPress={() => handleDelete(goal.id, goal.name)}>
                      <MaterialIcons name="delete-outline" size={18} color={C.textMuted} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.amountsRow}>
                    <View>
                      <Text style={[styles.amountLabel, { color: C.textMuted }]}>Saved</Text>
                      <Text style={[styles.amountValue, { color: goal.color }]}>{formatCurrency(goal.currentAmount)}</Text>
                    </View>
                    <View style={{ alignItems: 'center' }}>
                      <Text style={[styles.amountLabel, { color: C.textMuted }]}>Progress</Text>
                      <Text style={[styles.amountValue, { color: C.textPrimary }]}>{Math.round(pct * 100)}%</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.amountLabel, { color: C.textMuted }]}>Target</Text>
                      <Text style={[styles.amountValue, { color: C.textPrimary }]}>{formatCurrency(goal.targetAmount)}</Text>
                    </View>
                  </View>
                  <View style={[styles.progressBg, { backgroundColor: C.bgOverlay }]}>
                    <View style={[styles.progressFill, { width: `${pct * 100}%` as any, backgroundColor: isOverdue ? C.expense : isUrgent ? C.warning : goal.color }]} />
                  </View>
                  <View style={styles.goalFooter}>
                    <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }}>
                      {months > 0 ? `~${formatCurrency(monthlyNeeded)}/mo needed` : `${formatCurrency(remaining)} remaining`}
                    </Text>
                    <TouchableOpacity
                      style={[styles.allocateBtn, { backgroundColor: goal.color + '22', borderColor: goal.color + '60' }]}
                      onPress={() => handleAllocate(goal)}
                    >
                      <MaterialIcons name="add" size={14} color={goal.color} />
                      <Text style={{ fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: goal.color }}>Allocate</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: C.textPrimary, marginTop: Spacing.lg }]}>Completed</Text>
            {completedGoals.map(goal => (
              <View key={goal.id} style={[styles.goalCard, { backgroundColor: C.bgCard, borderColor: C.border, opacity: 0.75 }]}>
                <View style={styles.goalTop}>
                  <View style={[styles.goalIcon, { backgroundColor: C.income + '20' }]}>
                    <MaterialIcons name={goal.icon as any} size={24} color={C.income} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.goalName, { color: C.textPrimary }]}>{goal.name}</Text>
                    <Text style={{ fontSize: FontSize.xs, color: C.income }}>Goal reached! {formatCurrency(goal.targetAmount)}</Text>
                  </View>
                  <MaterialIcons name="check-circle" size={22} color={C.income} />
                  <TouchableOpacity style={{ padding: 4, marginLeft: 4 }} onPress={() => handleDelete(goal.id, goal.name)}>
                    <MaterialIcons name="delete-outline" size={18} color={C.textMuted} />
                  </TouchableOpacity>
                </View>
                <View style={[styles.progressBg, { backgroundColor: C.bgOverlay }]}>
                  <View style={[styles.progressFill, { width: '100%', backgroundColor: C.income }]} />
                </View>
              </View>
            ))}
          </>
        )}

        {savingsGoals.length === 0 && (
          <View style={[styles.emptyBox, { backgroundColor: C.bgCard, borderColor: C.border }]}>
            <MaterialIcons name="savings" size={56} color={C.textMuted} />
            <Text style={[styles.emptyTitle, { color: C.textSecondary }]}>No Goals Yet</Text>
            <Text style={{ fontSize: FontSize.sm, color: C.textMuted, textAlign: 'center', lineHeight: 20, marginBottom: Spacing.xl }}>Create a savings goal to track your progress and stay motivated</Text>
            <TouchableOpacity style={[styles.emptyBtn, { backgroundColor: C.primary }]} onPress={() => router.push('/add-goal')}>
              <MaterialIcons name="add" size={18} color={C.white} />
              <Text style={{ fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: C.white }}>Create First Goal</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: Spacing.base, paddingBottom: Spacing.lg,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  addBtn: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
  summaryCard: { borderRadius: Radius.xl, padding: Spacing.xl, marginBottom: Spacing.xl },
  summaryTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md },
  summaryLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.65)', fontWeight: FontWeight.medium, marginBottom: 4 },
  summaryValue: { fontSize: FontSize.xxl, fontWeight: FontWeight.extrabold, color: '#FFFFFF' },
  overallProgress: { height: 8, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 4, overflow: 'hidden', marginBottom: Spacing.sm },
  overallProgressFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 4 },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: Spacing.md },
  goalCard: { borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.md, borderWidth: 1 },
  goalTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
  goalIcon: { width: 48, height: 48, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  goalName: { fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: 3 },
  amountsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md },
  amountLabel: { fontSize: FontSize.xs, marginBottom: 3 },
  amountValue: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  progressBg: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: Spacing.md },
  progressFill: { height: '100%', borderRadius: 4 },
  goalFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  allocateBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full, borderWidth: 1 },
  emptyBox: { alignItems: 'center', padding: Spacing.xxxl, borderRadius: Radius.xl, borderWidth: 1, marginTop: Spacing.lg },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: Radius.lg, paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl },
});
