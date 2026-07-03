// Powered by OnSpace.AI
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { useAlert } from '@/template';
import { useTheme } from '@/contexts/ThemeContext';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const CELL_SIZE = Math.floor((375 - Spacing.base * 2 - Spacing.sm * 6) / 7);
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

export default function BillsScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const {
    bills, markBillPaid, deleteBill, getUpcomingBills,
    recurringIncome, markIncomeReceived, deleteRecurringIncome,
  } = useFinancial();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const now = new Date();
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const upcomingBills = getUpcomingBills();
  const totalMonthlyBills = bills.reduce((s, b) => s + b.amount, 0);
  const totalMonthlyIncome = recurringIncome.reduce((s, r) => s + r.amount, 0);
  const unpaidCount = bills.filter(b => !b.isPaid).length;
  const pendingIncomeCount = recurringIncome.filter(r => !r.isReceived).length;

  const getBillsForDay = (day: number) => bills.filter(b => b.dueDay === day);
  const getIncomeForDay = (day: number) => recurringIncome.filter(r => r.dayOfMonth === day);
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  const handleMarkPaid = (id: string, name: string) => {
    showAlert('Mark as Paid', `Mark "${name}" as paid for this month?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Mark Paid', onPress: () => markBillPaid(id) },
    ]);
  };

  const handleDeleteBill = (id: string, name: string) => {
    showAlert('Delete Bill', `Remove "${name}" from recurring bills?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteBill(id) },
    ]);
  };

  const handleMarkReceived = (id: string, name: string) => {
    showAlert('Mark as Received', `Mark "${name}" as received this month?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Mark Received', onPress: () => markIncomeReceived(id) },
    ]);
  };

  const handleDeleteIncome = (id: string, name: string) => {
    showAlert('Remove Income', `Remove "${name}" from recurring income?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteRecurringIncome(id) },
    ]);
  };

  const selectedDayBills = selectedDay ? getBillsForDay(selectedDay) : [];
  const selectedDayIncome = selectedDay ? getIncomeForDay(selectedDay) : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: C.textPrimary }]}>Bills & Income</Text>
          <Text style={{ fontSize: FontSize.sm, color: C.textMuted, marginTop: 2 }}>
            {unpaidCount} unpaid · {pendingIncomeCount} income pending
          </Text>
        </View>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: C.primary }]} onPress={() => router.push('/add-bill')}>
          <MaterialIcons name="add" size={22} color={C.white} />
        </TouchableOpacity>
      </View>

      {/* Summary Row */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <View style={[styles.summaryIcon, { backgroundColor: C.dangerDim }]}>
            <MaterialIcons name="event-note" size={16} color={C.expense} />
          </View>
          <Text style={[styles.summaryLabel, { color: C.textMuted }]}>Monthly Bills</Text>
          <Text style={[styles.summaryValue, { color: C.expense }]}>${totalMonthlyBills.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <View style={[styles.summaryIcon, { backgroundColor: C.incomeDim }]}>
            <MaterialIcons name="savings" size={16} color={C.income} />
          </View>
          <Text style={[styles.summaryLabel, { color: C.textMuted }]}>Expected Income</Text>
          <Text style={[styles.summaryValue, { color: C.income }]}>${totalMonthlyIncome.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <View style={[styles.summaryIcon, {
            backgroundColor: (totalMonthlyIncome - totalMonthlyBills) >= 0 ? C.incomeDim : C.dangerDim
          }]}>
            <MaterialIcons name="account-balance-wallet" size={16}
              color={(totalMonthlyIncome - totalMonthlyBills) >= 0 ? C.income : C.expense} />
          </View>
          <Text style={[styles.summaryLabel, { color: C.textMuted }]}>Net Monthly</Text>
          <Text style={[styles.summaryValue, {
            color: (totalMonthlyIncome - totalMonthlyBills) >= 0 ? C.income : C.expense
          }]}>
            {(totalMonthlyIncome - totalMonthlyBills) >= 0 ? '+' : '-'}${Math.abs(totalMonthlyIncome - totalMonthlyBills).toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Toggle */}
      <View style={[styles.toggleRow, { backgroundColor: C.bgCard }]}>
        <TouchableOpacity
          style={[styles.toggleBtn, viewMode === 'list' && { backgroundColor: C.primary }]}
          onPress={() => { setViewMode('list'); setSelectedDay(null); }}
        >
          <MaterialIcons name="list" size={18} color={viewMode === 'list' ? C.white : C.textMuted} />
          <Text style={[styles.toggleText, { color: viewMode === 'list' ? C.white : C.textMuted }]}>List</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, viewMode === 'calendar' && { backgroundColor: C.primary }]}
          onPress={() => setViewMode('calendar')}
        >
          <MaterialIcons name="calendar-month" size={18} color={viewMode === 'calendar' ? C.white : C.textMuted} />
          <Text style={[styles.toggleText, { color: viewMode === 'calendar' ? C.white : C.textMuted }]}>Calendar</Text>
        </TouchableOpacity>
      </View>

      {viewMode === 'list' ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: Spacing.base }}>
          {upcomingBills.filter(b => b.daysUntilDue <= 5).length > 0 && (
            <View style={[styles.alertBox, { backgroundColor: C.warningDim, borderColor: C.warning + '40' }]}>
              <MaterialIcons name="notifications-active" size={20} color={C.warning} />
              <Text style={{ fontSize: FontSize.sm, color: C.warning, fontWeight: FontWeight.medium, flex: 1 }}>
                {upcomingBills.filter(b => b.daysUntilDue <= 5).length} bill(s) due within 5 days
              </Text>
            </View>
          )}

          {/* ── INCOME SECTION ── */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: C.textPrimary }]}>Recurring Income</Text>
            <View style={[styles.incomePill, { backgroundColor: C.incomeDim }]}>
              <Text style={[styles.incomePillText, { color: C.income }]}>
                {recurringIncome.filter(r => r.isReceived).length}/{recurringIncome.length} received
              </Text>
            </View>
          </View>

          {recurringIncome.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: C.bgCard, borderColor: C.border }]}>
              <MaterialIcons name="savings" size={36} color={C.textMuted} />
              <Text style={[styles.emptyTitle, { color: C.textSecondary, fontSize: FontSize.base }]}>No Recurring Income</Text>
            </View>
          ) : (
            recurringIncome.map(item => (
              <View
                key={item.id}
                style={[
                  styles.incomeCard,
                  {
                    backgroundColor: item.isReceived ? C.bgCard : C.incomeDim,
                    borderColor: item.isReceived ? C.border : C.income + '40',
                    opacity: item.isReceived ? 0.7 : 1,
                  },
                ]}
              >
                <View style={[styles.incomeIcon, { backgroundColor: item.color + '25' }]}>
                  <MaterialIcons name={item.icon as any} size={22} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.billName, { color: C.textPrimary }]}>{item.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: 3 }}>
                    <View style={[styles.categoryTag, { backgroundColor: item.color + '20' }]}>
                      <Text style={[styles.categoryTagText, { color: item.color }]}>{item.category}</Text>
                    </View>
                    <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }}>
                      Expected: {item.dayOfMonth === 1 ? '1st' : item.dayOfMonth === 2 ? '2nd' : item.dayOfMonth === 3 ? '3rd' : `${item.dayOfMonth}th`} of month
                    </Text>
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Text style={[styles.incomeAmount, { color: C.income }]}>+${item.amount.toFixed(2)}</Text>
                  <View style={{ flexDirection: 'row', gap: 2, alignItems: 'center' }}>
                    {item.isReceived ? (
                      <View style={[styles.receivedBadge, { backgroundColor: C.incomeDim }]}>
                        <MaterialIcons name="check-circle" size={13} color={C.income} />
                        <Text style={[styles.receivedBadgeText, { color: C.income }]}>Received</Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={[styles.receiveBtn, { backgroundColor: C.income + '25', borderColor: C.income + '50' }]}
                        onPress={() => handleMarkReceived(item.id, item.name)}
                      >
                        <MaterialIcons name="check" size={13} color={C.income} />
                        <Text style={[styles.receiveBtnText, { color: C.income }]}>Mark Received</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity style={{ padding: 4 }} onPress={() => handleDeleteIncome(item.id, item.name)}>
                      <MaterialIcons name="delete-outline" size={18} color={C.textMuted} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}

          {/* ── BILLS SECTION ── */}
          <Text style={[styles.sectionTitle, { color: C.textPrimary, marginTop: Spacing.xl }]}>Upcoming Bills</Text>
          {upcomingBills.length === 0 && bills.filter(b => b.isPaid).length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: C.bgCard, borderColor: C.border }]}>
              <MaterialIcons name="event-note" size={48} color={C.textMuted} />
              <Text style={[styles.emptyTitle, { color: C.textSecondary }]}>No Bills Yet</Text>
              <Text style={{ fontSize: FontSize.sm, color: C.textMuted, textAlign: 'center', marginTop: Spacing.sm }}>Add recurring bills to track due dates and get reminders</Text>
            </View>
          ) : (
            upcomingBills.map(bill => {
              const urgent = bill.daysUntilDue <= 3;
              const soon = bill.daysUntilDue <= 7;
              return (
                <View key={bill.id} style={[styles.billCard, { backgroundColor: urgent ? C.dangerDim : C.bgCard, borderColor: urgent ? C.expense + '50' : C.border }]}>
                  <View style={[styles.billIcon, { backgroundColor: bill.color + '20' }]}>
                    <MaterialIcons name={bill.icon as any} size={22} color={bill.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 4 }}>
                      <Text style={[styles.billName, { color: C.textPrimary }]}>{bill.name}</Text>
                      {bill.isAutoPay && (
                        <View style={[styles.autoBadge, { backgroundColor: C.primaryDim }]}>
                          <Text style={[styles.autoBadgeText, { color: C.primaryLight }]}>AUTO</Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ fontSize: FontSize.xs, color: urgent ? C.expense : soon ? C.warning : C.textSecondary }}>
                      {bill.daysUntilDue === 0 ? 'Due TODAY' : bill.daysUntilDue === 1 ? 'Due TOMORROW' : `Due in ${bill.daysUntilDue} days · Day ${bill.dueDay}`}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={[styles.billAmount, { color: C.textPrimary }]}>${bill.amount.toFixed(2)}</Text>
                    <View style={{ flexDirection: 'row', gap: 4 }}>
                      <TouchableOpacity style={{ padding: 4 }} onPress={() => handleMarkPaid(bill.id, bill.name)}>
                        <MaterialIcons name="check-circle-outline" size={20} color={C.income} />
                      </TouchableOpacity>
                      <TouchableOpacity style={{ padding: 4 }} onPress={() => handleDeleteBill(bill.id, bill.name)}>
                        <MaterialIcons name="delete-outline" size={20} color={C.expense} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })
          )}

          {bills.filter(b => b.isPaid).length > 0 && (
            <>
              <Text style={[styles.sectionTitle, { color: C.textPrimary, marginTop: Spacing.xl }]}>Paid This Month</Text>
              {bills.filter(b => b.isPaid).map(bill => (
                <View key={bill.id} style={[styles.billCard, { backgroundColor: C.bgCard, borderColor: C.border, opacity: 0.6 }]}>
                  <View style={[styles.billIcon, { backgroundColor: C.income + '15' }]}>
                    <MaterialIcons name={bill.icon as any} size={22} color={C.income} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.billName, { color: C.textSecondary }]}>{bill.name}</Text>
                    <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }}>Paid</Text>
                  </View>
                  <Text style={[styles.billAmount, { color: C.textMuted }]}>${bill.amount.toFixed(2)}</Text>
                  <MaterialIcons name="check-circle" size={20} color={C.income} />
                </View>
              ))}
            </>
          )}

          <View style={{ height: 32 }} />
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.calNav}>
            <TouchableOpacity onPress={() => { if (calMonth === 0) { setCalYear(y => y - 1); setCalMonth(11); } else setCalMonth(m => m - 1); setSelectedDay(null); }} style={{ padding: 8 }}>
              <MaterialIcons name="chevron-left" size={24} color={C.textPrimary} />
            </TouchableOpacity>
            <Text style={[styles.calNavTitle, { color: C.textPrimary }]}>{MONTHS[calMonth]} {calYear}</Text>
            <TouchableOpacity onPress={() => { if (calMonth === 11) { setCalYear(y => y + 1); setCalMonth(0); } else setCalMonth(m => m + 1); setSelectedDay(null); }} style={{ padding: 8 }}>
              <MaterialIcons name="chevron-right" size={24} color={C.textPrimary} />
            </TouchableOpacity>
          </View>
          {/* Calendar legend */}
          <View style={[styles.calLegend, { marginHorizontal: Spacing.base, marginBottom: Spacing.md }]}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: C.expense }]} />
              <Text style={[styles.legendText, { color: C.textMuted }]}>Bill</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: C.income }]} />
              <Text style={[styles.legendText, { color: C.textMuted }]}>Income</Text>
            </View>
          </View>
          <View style={styles.calDayHeaders}>
            {DAYS.map(d => <Text key={d} style={[styles.calDayHeader, { color: C.textMuted }]}>{d}</Text>)}
          </View>
          <View style={styles.calGrid}>
            {Array.from({ length: firstDay }).map((_, i) => <View key={`e-${i}`} style={styles.calCell} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayBills = getBillsForDay(day);
              const dayIncome = getIncomeForDay(day);
              const isToday = now.getDate() === day && now.getMonth() === calMonth && now.getFullYear() === calYear;
              const isSelected = selectedDay === day;
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.calCell, isSelected && { backgroundColor: C.primaryDim, borderWidth: 1, borderColor: C.primary }]}
                  onPress={() => setSelectedDay(isSelected ? null : day)}
                >
                  <Text style={[styles.calDayNum, { color: C.textSecondary }, isToday && { color: C.primaryLight, fontWeight: FontWeight.bold }, isSelected && { color: C.primaryLight }]}>{day}</Text>
                  {(dayBills.length > 0 || dayIncome.length > 0) && (
                    <View style={styles.calDots}>
                      {dayBills.slice(0, 2).map(b => <View key={b.id} style={[styles.calDot, { backgroundColor: C.expense }]} />)}
                      {dayIncome.slice(0, 2).map(r => <View key={r.id} style={[styles.calDot, { backgroundColor: C.income }]} />)}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
          {selectedDay && (
            <View style={{ margin: Spacing.base }}>
              <Text style={[styles.calNavTitle, { color: C.textPrimary, marginBottom: Spacing.md, fontSize: FontSize.base }]}>
                {MONTHS[calMonth]} {selectedDay}
              </Text>
              {selectedDayBills.length === 0 && selectedDayIncome.length === 0 ? (
                <Text style={{ fontSize: FontSize.sm, color: C.textMuted, textAlign: 'center' }}>Nothing scheduled on this day</Text>
              ) : (
                <>
                  {selectedDayIncome.map(item => (
                    <View key={item.id} style={[styles.billCard, { backgroundColor: C.incomeDim, borderColor: C.income + '40', marginBottom: Spacing.sm }]}>
                      <View style={[styles.billIcon, { backgroundColor: item.color + '25' }]}>
                        <MaterialIcons name={item.icon as any} size={22} color={item.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.billName, { color: C.textPrimary }]}>{item.name}</Text>
                        <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }}>{item.category} · {item.isReceived ? 'Received' : 'Pending'}</Text>
                      </View>
                      <Text style={[styles.incomeAmount, { color: C.income }]}>+${item.amount.toFixed(2)}</Text>
                    </View>
                  ))}
                  {selectedDayBills.map(bill => (
                    <View key={bill.id} style={[styles.billCard, { backgroundColor: C.bgCard, borderColor: C.border }]}>
                      <View style={[styles.billIcon, { backgroundColor: bill.color + '20' }]}>
                        <MaterialIcons name={bill.icon as any} size={22} color={bill.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.billName, { color: C.textPrimary }]}>{bill.name}</Text>
                        {bill.isAutoPay && <Text style={{ fontSize: FontSize.xs, color: C.textSecondary }}>Auto-pay enabled</Text>}
                      </View>
                      <Text style={[styles.billAmount, { color: C.textPrimary }]}>${bill.amount.toFixed(2)}</Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: Spacing.sm,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  addBtn: { width: 36, height: 36, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },

  summaryRow: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.base, marginBottom: Spacing.md },
  summaryCard: { flex: 1, borderRadius: Radius.lg, padding: Spacing.sm, borderWidth: 1, alignItems: 'flex-start' },
  summaryIcon: { width: 28, height: 28, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  summaryLabel: { fontSize: 10, fontWeight: FontWeight.medium, marginBottom: 3 },
  summaryValue: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },

  toggleRow: {
    flexDirection: 'row', marginHorizontal: Spacing.base,
    borderRadius: Radius.lg, padding: 4, marginBottom: Spacing.md,
  },
  toggleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: Spacing.sm, borderRadius: Radius.md, gap: 6,
  },
  toggleText: { fontSize: FontSize.sm, fontWeight: FontWeight.medium },

  alertBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.lg, borderWidth: 1 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  incomePill: { paddingHorizontal: Spacing.md, paddingVertical: 4, borderRadius: Radius.full },
  incomePillText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },

  incomeCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1,
  },
  incomeIcon: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  incomeAmount: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  categoryTag: { paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.sm },
  categoryTagText: { fontSize: 10, fontWeight: FontWeight.semibold },
  receivedBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.full },
  receivedBadgeText: { fontSize: 10, fontWeight: FontWeight.bold },
  receiveBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: Spacing.sm, paddingVertical: 4,
    borderRadius: Radius.full, borderWidth: 1,
  },
  receiveBtnText: { fontSize: 10, fontWeight: FontWeight.bold },

  billCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: Radius.lg, padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md, borderWidth: 1,
  },
  billIcon: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  billName: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  autoBadge: { borderRadius: Radius.sm, paddingHorizontal: 6, paddingVertical: 2 },
  autoBadgeText: { fontSize: 9, fontWeight: FontWeight.bold },
  billAmount: { fontSize: FontSize.base, fontWeight: FontWeight.bold },

  emptyBox: { alignItems: 'center', padding: Spacing.xl, borderRadius: Radius.xl, borderWidth: 1, marginBottom: Spacing.md },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, marginTop: Spacing.sm },

  calNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.base, marginBottom: Spacing.sm },
  calNavTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  calLegend: { flexDirection: 'row', gap: Spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: FontSize.xs },
  calDayHeaders: { flexDirection: 'row', paddingHorizontal: Spacing.base, marginBottom: Spacing.sm },
  calDayHeader: { width: CELL_SIZE, textAlign: 'center', fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.base, gap: Spacing.sm },
  calCell: { width: CELL_SIZE, minHeight: CELL_SIZE, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.sm, paddingVertical: 4 },
  calDayNum: { fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  calDots: { flexDirection: 'row', gap: 2, marginTop: 2 },
  calDot: { width: 4, height: 4, borderRadius: 2 },
});
