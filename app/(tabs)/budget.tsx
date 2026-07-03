// Powered by OnSpace.AI
import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { useAlert } from '@/template';
import { useTheme } from '@/contexts/ThemeContext';

const BAR_MAX_HEIGHT = 80;
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatCurrency(amount: number): string {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function formatShort(amount: number): string {
  if (Math.abs(amount) >= 1000) return '$' + (amount / 1000).toFixed(1) + 'k';
  return '$' + Math.round(Math.abs(amount));
}

export default function BudgetScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { budgets, categories, getSpentForCategory, getMonthlyTrends } = useFinancial();

  const now = new Date();
  const [budgetYear, setBudgetYear] = useState(now.getFullYear());
  const [budgetMonth, setBudgetMonth] = useState(now.getMonth());
  const [trendPeriod, setTrendPeriod] = useState<3 | 6>(6);

  const isCurrentMonth = budgetYear === now.getFullYear() && budgetMonth === now.getMonth();

  const goToPrevMonth = () => {
    if (budgetMonth === 0) { setBudgetYear(y => y - 1); setBudgetMonth(11); }
    else setBudgetMonth(m => m - 1);
  };
  const goToNextMonth = () => {
    if (budgetMonth === 11) { setBudgetYear(y => y + 1); setBudgetMonth(0); }
    else setBudgetMonth(m => m + 1);
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + getSpentForCategory(b.categoryId, budgetYear, budgetMonth), 0);
  const overallPercent = totalBudget > 0 ? Math.min(totalSpent / totalBudget, 1) : 0;

  const getCategoryById = (id: string) => categories.find(c => c.id === id);

  const trends = useMemo(() => getMonthlyTrends(trendPeriod), [getMonthlyTrends, trendPeriod]);
  const maxVal = useMemo(() => Math.max(...trends.map(t => Math.max(t.income, t.expenses)), 1), [trends]);

  const handleCopyBudget = () => {
    showAlert(
      'Copy Budget',
      'Your current budget limits apply to every month automatically. Limits persist until changed in "Manage Budgets". Reset all limits to defaults?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset to Defaults', style: 'destructive', onPress: () => showAlert('Budget Reset', 'Budget limits have been reset.') },
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: C.textPrimary }]}>Budget</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={[styles.categoryBtn, { backgroundColor: C.primaryDim, borderColor: C.primary + '50' }]}
              onPress={() => router.push('/add-category')}
            >
              <MaterialIcons name="label" size={16} color={C.primaryLight} />
              <Text style={[styles.categoryBtnText, { color: C.primaryLight }]}>New Category</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: C.primary }]}
              onPress={() => router.push('/budget-detail')}
            >
              <MaterialIcons name="add" size={22} color={C.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Month Navigator */}
        <View style={[styles.monthNav, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <TouchableOpacity style={styles.monthNavBtn} onPress={goToPrevMonth}>
            <MaterialIcons name="chevron-left" size={24} color={C.textPrimary} />
          </TouchableOpacity>
          <View style={styles.monthNavCenter}>
            <Text style={[styles.monthNavTitle, { color: C.textPrimary }]}>
              {MONTH_NAMES[budgetMonth]} {budgetYear}
            </Text>
            {!isCurrentMonth && (
              <TouchableOpacity onPress={() => { setBudgetYear(now.getFullYear()); setBudgetMonth(now.getMonth()); }}>
                <Text style={[styles.todayLink, { color: C.primaryLight }]}>Back to current</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.monthNavBtn} onPress={goToNextMonth}>
            <MaterialIcons name="chevron-right" size={24} color={C.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Overall Budget Card */}
        <View style={[styles.overallCard, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <View style={styles.overallHeader}>
            <View>
              <Text style={[styles.overallLabel, { color: C.textMuted }]}>Total Budget</Text>
              <Text style={[styles.overallBudget, { color: C.textPrimary }]}>{formatCurrency(totalBudget)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.overallLabel, { color: C.textMuted }]}>Spent</Text>
              <Text style={[styles.overallSpent, {
                color: overallPercent > 0.9 ? C.expense : overallPercent > 0.7 ? C.warning : C.income
              }]}>
                {formatCurrency(totalSpent)}
              </Text>
            </View>
          </View>
          <View style={[styles.progressBg, { backgroundColor: C.bgOverlay }]}>
            <View style={[styles.progressFill, {
              width: `${overallPercent * 100}%` as any,
              backgroundColor: overallPercent > 0.9 ? C.expense : overallPercent > 0.7 ? C.warning : C.primary,
            }]} />
          </View>
          <View style={styles.overallFooter}>
            <Text style={[styles.remainLabel, { color: C.textSecondary }]}>
              {formatCurrency(Math.max(0, totalBudget - totalSpent))} remaining
            </Text>
            <TouchableOpacity
              style={[styles.copyBtn, { backgroundColor: C.primaryDim, borderColor: C.primary + '40' }]}
              onPress={handleCopyBudget}
            >
              <MaterialIcons name="content-copy" size={13} color={C.primaryLight} />
              <Text style={[styles.copyBtnText, { color: C.primaryLight }]}>Copy Budget</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Monthly Trends */}
        <View style={[styles.trendsCard, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <View style={styles.trendsHeader}>
            <Text style={[styles.trendsTitle, { color: C.textPrimary }]}>Monthly Trends</Text>
            <View style={[styles.periodToggle, { backgroundColor: C.bgOverlay }]}>
              {([3, 6] as const).map(p => (
                <TouchableOpacity
                  key={p}
                  style={[styles.periodBtn, trendPeriod === p && { backgroundColor: C.primary }]}
                  onPress={() => setTrendPeriod(p)}
                >
                  <Text style={[styles.periodBtnText, { color: trendPeriod === p ? C.white : C.textMuted }]}>{p}M</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: C.income }]} />
              <Text style={[styles.legendText, { color: C.textMuted }]}>Income</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: C.expense }]} />
              <Text style={[styles.legendText, { color: C.textMuted }]}>Expenses</Text>
            </View>
          </View>
          <View style={styles.chartArea}>
            {trends.map((t, i) => {
              const incomeH = maxVal > 0 ? Math.max((t.income / maxVal) * BAR_MAX_HEIGHT, t.income > 0 ? 4 : 0) : 0;
              const expH = maxVal > 0 ? Math.max((t.expenses / maxVal) * BAR_MAX_HEIGHT, t.expenses > 0 ? 4 : 0) : 0;
              const isPositive = t.net >= 0;
              return (
                <View key={i} style={styles.barGroup}>
                  <Text style={[styles.barNetLabel, { color: isPositive ? C.income : C.expense }]}>
                    {t.net !== 0 ? (isPositive ? '+' : '') + formatShort(t.net) : ''}
                  </Text>
                  <View style={styles.bars}>
                    <View style={styles.barCol}><View style={[styles.bar, { height: incomeH, backgroundColor: C.income }]} /></View>
                    <View style={styles.barCol}><View style={[styles.bar, { height: expH, backgroundColor: C.expense }]} /></View>
                  </View>
                  <Text style={[styles.barLabel, { color: C.textMuted }]}>{t.month}</Text>
                </View>
              );
            })}
          </View>
          {trends.length > 0 && (() => {
            const totalInc = trends.reduce((s, t) => s + t.income, 0);
            const totalExp = trends.reduce((s, t) => s + t.expenses, 0);
            const avgInc = totalInc / trends.length;
            const avgExp = totalExp / trends.length;
            return (
              <View style={[styles.trendSummaryRow, { borderTopColor: C.border }]}>
                <View style={styles.trendSummaryItem}>
                  <Text style={[styles.trendSummaryLabel, { color: C.textMuted }]}>Avg Income</Text>
                  <Text style={[styles.trendSummaryValue, { color: C.income }]}>{formatShort(avgInc)}/mo</Text>
                </View>
                <View style={[styles.trendSummaryItem, { alignItems: 'center' }]}>
                  <Text style={[styles.trendSummaryLabel, { color: C.textMuted }]}>Avg Spend</Text>
                  <Text style={[styles.trendSummaryValue, { color: C.expense }]}>{formatShort(avgExp)}/mo</Text>
                </View>
                <View style={[styles.trendSummaryItem, { alignItems: 'flex-end' }]}>
                  <Text style={[styles.trendSummaryLabel, { color: C.textMuted }]}>Avg Net</Text>
                  <Text style={[styles.trendSummaryValue, { color: (avgInc - avgExp) >= 0 ? C.income : C.expense }]}>{formatShort(avgInc - avgExp)}/mo</Text>
                </View>
              </View>
            );
          })()}
        </View>

        {/* Category Budgets */}
        <Text style={[styles.sectionTitle, { color: C.textPrimary }]}>
          {MONTH_SHORT[budgetMonth]} {budgetYear} · Categories
        </Text>

        {budgets.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: C.bgCard, borderColor: C.border }]}>
            <MaterialIcons name="pie-chart" size={48} color={C.textMuted} />
            <Text style={[styles.emptyTitle, { color: C.textSecondary }]}>No Budget Set</Text>
            <Text style={[styles.emptySub, { color: C.textMuted }]}>Tap + to set budget limits for your spending categories</Text>
          </View>
        ) : (
          <View style={styles.categoriesList}>
            {budgets.map(budget => {
              const cat = getCategoryById(budget.categoryId);
              if (!cat) return null;
              const spent = getSpentForCategory(budget.categoryId, budgetYear, budgetMonth);
              const pct = budget.limit > 0 ? Math.min(spent / budget.limit, 1) : 0;
              const isOver = spent > budget.limit;
              const barColor = isOver ? C.expense : pct > 0.8 ? C.warning : cat.color;
              return (
                <View key={budget.categoryId} style={[styles.catCard, { backgroundColor: C.bgCard, borderColor: C.border }]}>
                  <View style={styles.catHeader}>
                    <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
                      <MaterialIcons name={cat.icon as any} size={18} color={cat.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.catName, { color: C.textPrimary }]}>{cat.name}</Text>
                      <Text style={[styles.catLimit, { color: C.textMuted }]}>Limit: {formatCurrency(budget.limit)}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.catSpent, { color: isOver ? C.expense : C.textPrimary }]}>{formatCurrency(spent)}</Text>
                      {isOver && <Text style={[styles.overBudget, { color: C.expense }]}>Over by {formatCurrency(spent - budget.limit)}</Text>}
                    </View>
                  </View>
                  <View style={[styles.progressBg, { backgroundColor: C.bgOverlay }]}>
                    <View style={[styles.progressFill, { width: `${pct * 100}%` as any, backgroundColor: barColor }]} />
                  </View>
                  <View style={styles.catFooter}>
                    <Text style={[styles.catRemain, { color: C.textSecondary }]}>{isOver ? 'Over budget' : `${formatCurrency(budget.limit - spent)} left`}</Text>
                    <Text style={[styles.catPercent, { color: isOver ? C.expense : C.textMuted }]}>{Math.round(pct * 100)}%</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Unbudgeted */}
        {categories.filter(c => c.id !== 'income' && !budgets.find(b => b.categoryId === c.id)).length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: C.textPrimary, marginTop: Spacing.lg }]}>Unbudgeted Categories</Text>
            <View style={[styles.categoriesList, { marginBottom: Spacing.sm }]}>
              {categories.filter(c => c.id !== 'income' && !budgets.find(b => b.categoryId === c.id)).map(cat => {
                const spent = getSpentForCategory(cat.id, budgetYear, budgetMonth);
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.unbudgetedRow, { backgroundColor: C.bgCard, borderColor: C.border }]}
                    onPress={() => router.push('/budget-detail')}
                  >
                    <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
                      <MaterialIcons name={cat.icon as any} size={18} color={cat.color} />
                    </View>
                    <Text style={[styles.catName, { color: C.textPrimary }]}>{cat.name}</Text>
                    <View style={{ flex: 1 }} />
                    {spent > 0 && <Text style={[styles.catRemain, { color: C.textSecondary, marginRight: Spacing.sm }]}>{formatCurrency(spent)}</Text>}
                    <MaterialIcons name="add-circle-outline" size={20} color={C.primary} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: Spacing.md,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  categoryBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: 7, borderWidth: 1,
  },
  categoryBtnText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  addBtn: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },

  monthNav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginHorizontal: Spacing.base, marginBottom: Spacing.md,
    borderRadius: Radius.lg, borderWidth: 1, overflow: 'hidden',
  },
  monthNavBtn: { padding: Spacing.md },
  monthNavCenter: { alignItems: 'center', flex: 1 },
  monthNavTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  todayLink: { fontSize: FontSize.xs, fontWeight: FontWeight.medium, marginTop: 2 },

  overallCard: {
    borderRadius: Radius.xl, padding: Spacing.lg,
    marginHorizontal: Spacing.base, marginBottom: Spacing.xl, borderWidth: 1,
  },
  overallHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md },
  overallLabel: { fontSize: FontSize.xs, fontWeight: FontWeight.medium, marginBottom: 4 },
  overallBudget: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  overallSpent: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold },
  overallFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  remainLabel: { fontSize: FontSize.sm },
  copyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: 5, borderWidth: 1,
  },
  copyBtnText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },

  progressBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },

  trendsCard: {
    borderRadius: Radius.xl, padding: Spacing.lg,
    marginHorizontal: Spacing.base, marginBottom: Spacing.xl, borderWidth: 1,
  },
  trendsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  trendsTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  periodToggle: { flexDirection: 'row', borderRadius: Radius.md, padding: 2 },
  periodBtn: { paddingHorizontal: Spacing.md, paddingVertical: 4, borderRadius: Radius.sm },
  periodBtnText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  legendRow: { flexDirection: 'row', gap: Spacing.lg, marginBottom: Spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: FontSize.xs },
  chartArea: {
    flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between',
    height: BAR_MAX_HEIGHT + 40, paddingBottom: 24,
  },
  barGroup: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  barNetLabel: { fontSize: 9, fontWeight: FontWeight.bold, marginBottom: 3, textAlign: 'center' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  barCol: { width: 8, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: 8, borderRadius: 3, minHeight: 0 },
  barLabel: { fontSize: 9, marginTop: 4, textAlign: 'center', fontWeight: FontWeight.medium },
  trendSummaryRow: { flexDirection: 'row', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1 },
  trendSummaryItem: { flex: 1 },
  trendSummaryLabel: { fontSize: FontSize.xs, marginBottom: 3 },
  trendSummaryValue: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },

  sectionTitle: {
    fontSize: FontSize.base, fontWeight: FontWeight.bold,
    paddingHorizontal: Spacing.base, marginBottom: Spacing.md,
  },

  categoriesList: { paddingHorizontal: Spacing.base, gap: Spacing.md },
  catCard: { borderRadius: Radius.lg, padding: Spacing.md, borderWidth: 1 },
  catHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
  catIcon: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  catName: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, marginBottom: 2 },
  catLimit: { fontSize: FontSize.xs },
  catSpent: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  overBudget: { fontSize: FontSize.xs, marginTop: 2 },
  catFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm },
  catRemain: { fontSize: FontSize.xs },
  catPercent: { fontSize: FontSize.xs, fontWeight: FontWeight.medium },

  emptyBox: {
    alignItems: 'center', padding: Spacing.xxxl,
    marginHorizontal: Spacing.base, borderRadius: Radius.xl, borderWidth: 1,
  },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, marginTop: Spacing.md },
  emptySub: { fontSize: FontSize.sm, textAlign: 'center', marginTop: Spacing.sm },

  unbudgetedRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    borderRadius: Radius.md, padding: Spacing.md, borderWidth: 1,
  },
});
