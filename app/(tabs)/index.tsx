// Powered by OnSpace.AI
import React, { useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius, Shadow } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { useTheme } from '@/contexts/ThemeContext';

function formatCurrency(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return amount < 0 ? `-$${formatted}` : `$${formatted}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function DashboardScreen() {
  const router = useRouter();
  const { C } = useTheme();
  const {
    accounts, transactions, categories, totalBalance,
    isConnected, isSyncing, syncData, syncError, getUpcomingBills,
    itemErrors, institutionCount,
  } = useFinancial();

  const upcomingBills = getUpcomingBills().slice(0, 3);
  const recentTx = transactions.slice(0, 5);

  const monthlyStats = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    let income = 0, expenses = 0;
    transactions.forEach(t => {
      if (t.date >= startOfMonth) {
        if (t.amount > 0) income += t.amount;
        else expenses += Math.abs(t.amount);
      }
    });
    return { income, expenses };
  }, [transactions]);

  const getCategoryById = (id: string) => categories.find(c => c.id === id);

  if (!isConnected) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <View style={{ flex: 1 }}>
          <Image source={require('@/assets/images/finance-hero.png')} style={{ width: '100%', height: 260 }} contentFit="cover" transition={300} />
          <View style={{ flex: 1, padding: Spacing.xl }}>
            <Text style={{ fontSize: FontSize.display, fontWeight: FontWeight.extrabold, color: C.textPrimary, lineHeight: 42, marginBottom: Spacing.md }}>
              Your Money,{'\n'}Unified.
            </Text>
            <Text style={{ fontSize: FontSize.md, color: C.textSecondary, lineHeight: 24, marginBottom: Spacing.xxl }}>
              Connect your bank accounts to track spending, manage budgets, and stay on top of bills — all in one place.
            </Text>
            <TouchableOpacity
              style={[styles.connectBtn, { backgroundColor: C.primary }, Shadow.glow]}
              onPress={() => router.push('/plaid-link')} activeOpacity={0.8} disabled={isSyncing}
            >
              {isSyncing ? <ActivityIndicator color={C.white} size="small" /> : (
                <>
                  <MaterialIcons name="account-balance" size={20} color={C.white} />
                  <Text style={{ fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: C.white }}>Connect Bank Account</Text>
                </>
              )}
            </TouchableOpacity>
            {isSyncing && <Text style={{ fontSize: FontSize.sm, color: C.textSecondary, textAlign: 'center', marginBottom: Spacing.sm }}>Syncing transactions...</Text>}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: Spacing.sm }}>
              <MaterialIcons name="lock" size={14} color={C.textMuted} />
              <Text style={{ fontSize: FontSize.xs, color: C.textMuted }}>256-bit encrypted · Read-only access</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView style={{ flex: 1, paddingHorizontal: Spacing.base }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Image
              source={require('@/assets/images/icon.png')}
              style={styles.brandIcon}
              contentFit="cover"
              transition={200}
            />
            <View>
              <Text style={[styles.brandName, { color: C.textPrimary }]}>FinanceVault</Text>
              <Text style={{ fontSize: FontSize.xs, color: C.textMuted, fontWeight: FontWeight.medium }}>Good morning</Text>
            </View>
          </View>
          <TouchableOpacity style={[styles.syncBtn, { backgroundColor: C.primaryDim }]} onPress={() => syncData()}>
            <MaterialIcons name="sync" size={20} color={C.primaryLight} />
          </TouchableOpacity>
        </View>

        {/* Net Worth Card */}
        <View style={[styles.netWorthCard, { backgroundColor: C.primary }, Shadow.glow]}>
          <Text style={styles.netWorthLabel}>Total Net Worth</Text>
          <Text style={styles.netWorthValue}>{formatCurrency(totalBalance)}</Text>
          <View style={styles.monthlyRow}>
            <View style={styles.monthStat}>
              <MaterialIcons name="arrow-downward" size={14} color="#00C896" />
              <Text style={styles.monthStatLabel}>Income</Text>
              <Text style={[styles.monthStatValue, { color: '#00C896' }]}>{formatCurrency(monthlyStats.income)}</Text>
            </View>
            <View style={styles.monthDivider} />
            <View style={styles.monthStat}>
              <MaterialIcons name="arrow-upward" size={14} color="#FF4D6A" />
              <Text style={styles.monthStatLabel}>Spending</Text>
              <Text style={[styles.monthStatValue, { color: '#FF4D6A' }]}>{formatCurrency(monthlyStats.expenses)}</Text>
            </View>
          </View>
        </View>

        {/* Accounts */}
        <Text style={[styles.sectionTitle, { color: C.textPrimary }]}>Accounts</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: Spacing.base, gap: Spacing.md, marginBottom: Spacing.xl }}>
          {accounts.map(acc => (
            <View key={acc.id} style={[styles.accountCard, { backgroundColor: C.bgCard, borderColor: acc.color + '40' }]}>
              <View style={[styles.accountDot, { backgroundColor: acc.color }]} />
              <Text style={{ fontSize: FontSize.xs, color: C.textMuted, marginBottom: 2 }}>{acc.bank}</Text>
              <Text style={{ fontSize: FontSize.sm, color: C.textSecondary, marginBottom: Spacing.sm }}>{acc.name} ···{acc.lastFour}</Text>
              <Text style={{ fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: acc.balance < 0 ? C.expense : C.textPrimary, marginBottom: 4 }}>{formatCurrency(acc.balance)}</Text>
              <Text style={{ fontSize: FontSize.xs, color: C.textMuted, fontWeight: FontWeight.medium }}>{acc.type.toUpperCase()}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Re-link Banner — shown when one or more banks need re-authentication */}
        {itemErrors.length > 0 && (
          <TouchableOpacity
            style={[styles.relinkBanner, { backgroundColor: '#FF4D6A15', borderColor: '#FF4D6A40' }]}
            onPress={() => router.push('/plaid-link')}
          >
            <View style={[styles.alertIcon, { backgroundColor: '#FF4D6A20' }]}>
              <MaterialIcons name="link-off" size={18} color="#FF4D6A" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: '#FF4D6A', marginBottom: 2 }}>Bank Re-link Required</Text>
              <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }} numberOfLines={1}>
                {itemErrors.map(e => e.institution_name).join(', ')} — tap to reconnect
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color="#FF4D6A" />
          </TouchableOpacity>
        )}

        {/* Bill Alert */}
        {upcomingBills.filter(b => b.daysUntilDue <= 5).length > 0 && (
          <TouchableOpacity
            style={[styles.alertBanner, { backgroundColor: C.warningDim, borderColor: C.warning + '40' }]}
            onPress={() => router.push('/(tabs)/bills')}
          >
            <View style={[styles.alertIcon, { backgroundColor: C.warning + '20' }]}>
              <MaterialIcons name="warning" size={18} color={C.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: C.warning, marginBottom: 2 }}>Bills Due Soon</Text>
              <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }}>
                {upcomingBills.filter(b => b.daysUntilDue <= 5).map(b => b.name).join(', ')} due within 5 days
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={C.warning} />
          </TouchableOpacity>
        )}

        {/* Upcoming Bills */}
        <View style={[styles.sectionHeader, { marginBottom: Spacing.md }]}>
          <Text style={[styles.sectionTitle, { color: C.textPrimary, marginBottom: 0 }]}>Upcoming Bills</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/bills')}>
            <Text style={{ fontSize: FontSize.sm, color: C.primaryLight, fontWeight: FontWeight.medium }}>See All</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.listCard, { backgroundColor: C.bgCard, marginBottom: Spacing.xl }]}>
          {upcomingBills.map(bill => (
            <View key={bill.id} style={[styles.listRow, { borderBottomColor: C.border }]}>
              <View style={[styles.smallIcon, { backgroundColor: bill.color + '20' }]}>
                <MaterialIcons name={bill.icon as any} size={18} color={bill.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: C.textPrimary, marginBottom: 2 }}>{bill.name}</Text>
                <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }}>
                  {bill.daysUntilDue === 0 ? 'Due today' : bill.daysUntilDue === 1 ? 'Due tomorrow' : `Due in ${bill.daysUntilDue} days`}
                </Text>
              </View>
              <Text style={{ fontSize: FontSize.base, fontWeight: FontWeight.bold, color: bill.daysUntilDue <= 3 ? C.warning : C.textPrimary }}>
                ${bill.amount.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        {/* Recent Transactions */}
        <View style={[styles.sectionHeader, { marginBottom: Spacing.md }]}>
          <Text style={[styles.sectionTitle, { color: C.textPrimary, marginBottom: 0 }]}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
            <Text style={{ fontSize: FontSize.sm, color: C.primaryLight, fontWeight: FontWeight.medium }}>See All</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.listCard, { backgroundColor: C.bgCard, marginBottom: Spacing.xl }]}>
          {recentTx.map(tx => {
            const cat = getCategoryById(tx.categoryId);
            return (
              <View key={tx.id} style={[styles.listRow, { borderBottomColor: C.border }]}>
                <View style={[styles.smallIcon, { backgroundColor: (cat?.color || C.primary) + '20' }]}>
                  <MaterialIcons name={cat?.icon as any || 'receipt'} size={18} color={cat?.color || C.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: C.textPrimary, marginBottom: 2 }} numberOfLines={1}>{tx.description}</Text>
                  <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }}>{formatDate(tx.date)} · {cat?.name}</Text>
                </View>
                <Text style={{ fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: tx.amount > 0 ? C.income : C.textPrimary }}>
                  {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  brandIcon: { width: 40, height: 40, borderRadius: Radius.md },
  brandName: { fontSize: FontSize.lg, fontWeight: FontWeight.extrabold, letterSpacing: -0.3, marginBottom: 1 },
  connectBtn: {
    borderRadius: Radius.lg, paddingVertical: Spacing.base, paddingHorizontal: Spacing.xl,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: Spacing.base, paddingBottom: Spacing.lg,
  },
  syncBtn: { width: 40, height: 40, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
  relinkBanner: {
    borderRadius: Radius.lg, padding: Spacing.md,
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    marginBottom: Spacing.lg, borderWidth: 1,
  },
  netWorthCard: { borderRadius: Radius.xl, padding: Spacing.xl, marginBottom: Spacing.xl },
  netWorthLabel: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.7)', fontWeight: FontWeight.medium, marginBottom: 6 },
  netWorthValue: { fontSize: FontSize.display, fontWeight: FontWeight.extrabold, color: '#FFFFFF', marginBottom: Spacing.lg },
  monthlyRow: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: Radius.md, padding: Spacing.md },
  monthStat: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  monthDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: Spacing.sm },
  monthStatLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.6)', flex: 1 },
  monthStatValue: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, marginBottom: Spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  accountCard: { borderRadius: Radius.lg, padding: Spacing.base, width: 160, borderWidth: 1 },
  accountDot: { width: 8, height: 8, borderRadius: Radius.full, marginBottom: Spacing.sm },
  alertBanner: {
    borderRadius: Radius.lg, padding: Spacing.md,
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    marginBottom: Spacing.xl, borderWidth: 1,
  },
  alertIcon: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
  listCard: { borderRadius: Radius.lg, overflow: 'hidden' },
  listRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, borderBottomWidth: 1, gap: Spacing.md },
  smallIcon: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
});
