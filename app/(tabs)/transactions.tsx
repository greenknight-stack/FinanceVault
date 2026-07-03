// Powered by OnSpace.AI
import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SectionList, Dimensions, TextInput, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { Transaction } from '@/constants/mockData';
import { useAlert } from '@/template';
import { useTheme } from '@/contexts/ThemeContext';

const CELL_SIZE_FALLBACK = Math.floor((375 - Spacing.base * 2 - Spacing.sm * 6) / 7);

function formatCurrency(amount: number): string {
  const abs = Math.abs(amount);
  return (amount < 0 ? '-$' : '+$') + abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function getDayLabel(dateStr: string): string {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  const d = new Date(dateStr + 'T00:00:00');
  if (d.getTime() === today.getTime()) return 'Today';
  if (d.getTime() === yesterday.getTime()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

type TxSection = { title: string; date: string; dailyTotal: number; data: Transaction[] };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toDateStr(d: Date) { return d.toISOString().split('T')[0]; }

export default function TransactionsScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { transactions, categories, isConnected } = useFinancial();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [showDateFilter, setShowDateFilter] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [appliedFrom, setAppliedFrom] = useState('');
  const [appliedTo, setAppliedTo] = useState('');

  const hasDateFilter = appliedFrom !== '' || appliedTo !== '';

  const applyDateFilter = () => {
    if (appliedFrom && appliedTo && appliedFrom > appliedTo) {
      showAlert('Invalid Range', 'Start date must be before end date.');
      return;
    }
    setAppliedFrom(dateFrom);
    setAppliedTo(dateTo);
    setShowDateFilter(false);
  };

  const clearDateFilter = () => {
    setDateFrom(''); setDateTo(''); setAppliedFrom(''); setAppliedTo('');
  };

  const handleExportPDF = async () => {
    try {
      const exportTxs = filteredTransactions;
      if (exportTxs.length === 0) {
        showAlert('No Data', 'No transactions to export for the current filters.');
        return;
      }
      const Print = await import('expo-print');
      const Sharing = await import('expo-sharing');
      const getCat = (id: string) => categories.find(c => c.id === id);

      // Monthly summary
      const now2 = new Date();
      const monthLabel = now2.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      const totalIncome = exportTxs.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
      const totalExpenses = exportTxs.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
      const net = totalIncome - totalExpenses;

      // Top categories by spend
      const catSpend: Record<string, number> = {};
      exportTxs.filter(t => t.amount < 0).forEach(t => {
        catSpend[t.categoryId] = (catSpend[t.categoryId] || 0) + Math.abs(t.amount);
      });
      const topCats = Object.entries(catSpend)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([id, amt]) => ({ name: getCat(id)?.name || id, color: getCat(id)?.color || '#8080A8', amt }));

      const topCatRows = topCats.map(c =>
        `<tr><td style="padding:6px 12px;color:#333">${c.name}</td><td style="padding:6px 12px;text-align:right;color:#c0392b;font-weight:600">-$${c.amt.toFixed(2)}</td></tr>`
      ).join('');

      // Transaction rows
      const txRows = exportTxs.map(tx => {
        const cat = getCat(tx.categoryId);
        const amtColor = tx.amount > 0 ? '#27ae60' : '#c0392b';
        const amtStr = (tx.amount > 0 ? '+$' : '-$') + Math.abs(tx.amount).toFixed(2);
        return `<tr>
          <td style="padding:6px 12px;color:#555;font-size:12px">${tx.date}</td>
          <td style="padding:6px 12px;color:#222;font-size:12px">${tx.description}</td>
          <td style="padding:6px 12px;font-size:12px"><span style="background:${(cat?.color || '#8080A8')}22;color:${cat?.color || '#8080A8'};padding:2px 8px;border-radius:10px;font-size:11px">${cat?.name || tx.categoryId}</span></td>
          <td style="padding:6px 12px;text-align:right;color:${amtColor};font-weight:600;font-size:12px">${amtStr}</td>
        </tr>`;
      }).join('');

      const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; margin: 0; padding: 32px; background: #f8f9fa; color: #222; }
  .header { background: linear-gradient(135deg, #6C5CE7, #a29bfe); color: white; border-radius: 12px; padding: 28px 32px; margin-bottom: 24px; }
  .header h1 { margin: 0 0 4px; font-size: 26px; font-weight: 800; }
  .header p { margin: 0; opacity: 0.8; font-size: 14px; }
  .summary { display: flex; gap: 16px; margin-bottom: 24px; }
  .stat { flex: 1; background: white; border-radius: 10px; padding: 16px 20px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
  .stat-label { font-size: 11px; color: #888; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
  .stat-value { font-size: 22px; font-weight: 800; }
  .income { color: #27ae60; } .expense { color: #c0392b; } .net { color: ${net >= 0 ? '#27ae60' : '#c0392b'}; }
  .section { background: white; border-radius: 10px; padding: 0; margin-bottom: 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.08); overflow: hidden; }
  .section-title { font-size: 13px; font-weight: 700; color: #444; text-transform: uppercase; letter-spacing: 0.6px; padding: 14px 20px; background: #f1f3f5; border-bottom: 1px solid #e9ecef; }
  table { width: 100%; border-collapse: collapse; }
  tr:nth-child(even) td { background: #fafafa; }
  th { padding: 8px 12px; text-align: left; font-size: 11px; color: #888; font-weight: 600; text-transform: uppercase; background: #f8f9fa; border-bottom: 1px solid #e9ecef; }
  .footer { text-align: center; color: #aaa; font-size: 11px; margin-top: 24px; }
</style>
</head>
<body>
  <div class="header">
    <h1>FinanceVault</h1>
    <p>Monthly Report &mdash; ${monthLabel}</p>
    <p style="margin-top:8px;opacity:0.7;font-size:12px">Generated ${now2.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
  </div>
  <div class="summary">
    <div class="stat"><div class="stat-label">Income</div><div class="stat-value income">+$${totalIncome.toFixed(2)}</div></div>
    <div class="stat"><div class="stat-label">Expenses</div><div class="stat-value expense">-$${totalExpenses.toFixed(2)}</div></div>
    <div class="stat"><div class="stat-label">Net</div><div class="stat-value net">${net >= 0 ? '+' : '-'}$${Math.abs(net).toFixed(2)}</div></div>
    <div class="stat"><div class="stat-label">Transactions</div><div class="stat-value" style="color:#6C5CE7">${exportTxs.length}</div></div>
  </div>
  ${topCats.length > 0 ? `<div class="section">
    <div class="section-title">Top Spending Categories</div>
    <table><tbody>${topCatRows}</tbody></table>
  </div>` : ''}
  <div class="section">
    <div class="section-title">Transactions (${exportTxs.length})</div>
    <table>
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th style="text-align:right">Amount</th></tr></thead>
      <tbody>${txRows}</tbody>
    </table>
  </div>
  <div class="footer">FinanceVault &bull; Exported ${toDateStr(new Date())}</div>
</body>
</html>`;

      const { uri } = await Print.printToFileAsync({ html, base64: false });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Export PDF Report', UTI: 'com.adobe.pdf' });
      } else {
        showAlert('PDF Saved', `Report saved to: ${uri}`);
      }
    } catch (e) {
      showAlert('Export Failed', 'Could not generate PDF. Please try again.');
    }
  };

  const handleExportCSV = async () => {
    try {
      const exportTxs = filteredTransactions;
      if (exportTxs.length === 0) {
        showAlert('No Data', 'No transactions to export for the current filters.');
        return;
      }
      const FileSystem = await import('expo-file-system');
      const Sharing = await import('expo-sharing');
      const getCat = (id: string) => categories.find(c => c.id === id);
      const header = 'Date,Description,Category,Amount,Account\n';
      const rows = exportTxs.map(tx => {
        const cat = getCat(tx.categoryId);
        const desc = tx.description.replace(/,/g, ' ');
        const catName = (cat?.name || tx.categoryId).replace(/,/g, ' ');
        return `${tx.date},"${desc}","${catName}",${tx.amount},${tx.accountId}`;
      }).join('\n');
      const path = (FileSystem.documentDirectory || '') + `transactions_${toDateStr(new Date())}.csv`;
      await FileSystem.writeAsStringAsync(path, header + rows, { encoding: FileSystem.EncodingType.UTF8 });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(path, { mimeType: 'text/csv', dialogTitle: 'Export Transactions' });
      } else {
        showAlert('Exported', `Saved to: ${path}`);
      }
    } catch {
      showAlert('Export Failed', 'Could not export transactions. Please try again.');
    }
  };

  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const now = new Date();

  const getCategoryById = (id: string) => categories.find(c => c.id === id);

  // Flat filtered list (used for export and calendar)
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];
    if (selectedCategoryFilter) result = result.filter(t => t.categoryId === selectedCategoryFilter);
    if (selectedDate) result = result.filter(t => t.date === selectedDate);
    if (appliedFrom) result = result.filter(t => t.date >= appliedFrom);
    if (appliedTo) result = result.filter(t => t.date <= appliedTo);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(t =>
        t.description.toLowerCase().includes(q) ||
        (t.merchant || '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [transactions, selectedCategoryFilter, selectedDate, appliedFrom, appliedTo, searchQuery]);

  // Grouped sections for the list view
  const groupedSections = useMemo<TxSection[]>(() => {
    const map = new Map<string, Transaction[]>();
    for (const tx of filteredTransactions) {
      if (!map.has(tx.date)) map.set(tx.date, []);
      map.get(tx.date)!.push(tx);
    }
    const sortedDates = Array.from(map.keys()).sort((a, b) => b.localeCompare(a));
    return sortedDates.map(date => {
      const data = map.get(date)!;
      const dailyTotal = data.reduce((sum, t) => sum + t.amount, 0);
      return { title: getDayLabel(date), date, dailyTotal, data };
    });
  }, [filteredTransactions]);

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const txDates = useMemo(() => {
    const map: Record<string, Transaction[]> = {};
    transactions.forEach(t => { if (!map[t.date]) map[t.date] = []; map[t.date].push(t); });
    return map;
  }, [transactions]);

  const getDateStr = (day: number) =>
    `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const calendarDayTxs = selectedDate ? (txDates[selectedDate] || []) : [];

  if (!isConnected) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl }}>
          <MaterialIcons name="receipt-long" size={64} color={C.textMuted} />
          <Text style={{ fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: C.textSecondary, marginTop: Spacing.md, textAlign: 'center' }}>No Transactions</Text>
          <Text style={{ fontSize: FontSize.sm, color: C.textMuted, marginTop: Spacing.sm, textAlign: 'center' }}>Connect a bank account to see your transactions</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: C.textPrimary }]}>Transactions</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: C.bgCard, borderColor: C.border }, hasDateFilter && { borderColor: C.primary, backgroundColor: C.primaryDim }]}
            onPress={() => { setDateFrom(appliedFrom); setDateTo(appliedTo); setShowDateFilter(true); }}
          >
            <MaterialIcons name="date-range" size={19} color={hasDateFilter ? C.primaryLight : C.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: C.bgCard, borderColor: C.border }]}
            onPress={handleExportCSV}
          >
            <MaterialIcons name="file-download" size={19} color={C.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: C.bgCard, borderColor: C.border }]}
            onPress={handleExportPDF}
          >
            <MaterialIcons name="picture-as-pdf" size={19} color="#E74C3C" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: C.primary }]}
            onPress={() => router.push('/add-transaction')}
          >
            <MaterialIcons name="add" size={22} color={C.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchBar, { backgroundColor: C.bgCard, borderColor: C.border }]}>
        <MaterialIcons name="search" size={18} color={C.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: C.textPrimary }]}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search transactions..."
          placeholderTextColor={C.textMuted}
          selectionColor={C.primary}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <MaterialIcons name="close" size={16} color={C.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Active date range badge */}
      {hasDateFilter && (
        <TouchableOpacity
          style={[styles.filterBadge, { backgroundColor: C.primaryDim, borderColor: C.primary + '50' }]}
          onPress={clearDateFilter}
        >
          <MaterialIcons name="filter-alt" size={13} color={C.primaryLight} />
          <Text style={[styles.filterBadgeText, { color: C.primaryLight }]}>
            {appliedFrom || '...'} to {appliedTo || '...'}
          </Text>
          <MaterialIcons name="close" size={13} color={C.primaryLight} />
        </TouchableOpacity>
      )}

      {/* Date Range Modal */}
      <Modal visible={showDateFilter} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.dateModal, { backgroundColor: C.bgElevated, borderColor: C.border }]}>
            <View style={styles.dateModalHeader}>
              <Text style={[styles.dateModalTitle, { color: C.textPrimary }]}>Filter by Date Range</Text>
              <TouchableOpacity onPress={() => setShowDateFilter(false)}>
                <MaterialIcons name="close" size={22} color={C.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.dateLabel, { color: C.textSecondary }]}>From (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.dateInput, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]}
              value={dateFrom} onChangeText={setDateFrom}
              placeholder="e.g. 2026-06-01" placeholderTextColor={C.textMuted} selectionColor={C.primary}
            />
            <Text style={[styles.dateLabel, { color: C.textSecondary }]}>To (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.dateInput, { backgroundColor: C.bgCard, color: C.textPrimary, borderColor: C.border }]}
              value={dateTo} onChangeText={setDateTo}
              placeholder="e.g. 2026-06-30" placeholderTextColor={C.textMuted} selectionColor={C.primary}
            />
            <View style={styles.dateModalBtns}>
              <TouchableOpacity
                style={[styles.clearBtn, { backgroundColor: C.bgCard, borderColor: C.border }]}
                onPress={() => { setDateFrom(''); setDateTo(''); setAppliedFrom(''); setAppliedTo(''); setShowDateFilter(false); }}
              >
                <Text style={[styles.clearBtnText, { color: C.textSecondary }]}>Clear</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.applyBtn, { backgroundColor: C.primary }]} onPress={applyDateFilter}>
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* View Toggle */}
      <View style={[styles.toggleRow, { backgroundColor: C.bgCard, marginHorizontal: Spacing.base }]}>
        <TouchableOpacity
          style={[styles.toggleBtn, viewMode === 'list' && { backgroundColor: C.primary }]}
          onPress={() => { setViewMode('list'); setSelectedDate(null); }}
        >
          <MaterialIcons name="list" size={18} color={viewMode === 'list' ? C.white : C.textMuted} />
          <Text style={[styles.toggleText, { color: viewMode === 'list' ? C.white : C.textMuted }]}>List</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, viewMode === 'calendar' && { backgroundColor: C.primary }]}
          onPress={() => setViewMode('calendar')}
        >
          <MaterialIcons name="calendar-today" size={18} color={viewMode === 'calendar' ? C.white : C.textMuted} />
          <Text style={[styles.toggleText, { color: viewMode === 'calendar' ? C.white : C.textMuted }]}>Calendar</Text>
        </TouchableOpacity>
      </View>

      {viewMode === 'list' ? (
        <>
          {/* Category Filter */}
          <View style={{ height: 52 }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
              <TouchableOpacity
                style={[styles.filterChip, { backgroundColor: C.bgCard, borderColor: C.border }, !selectedCategoryFilter && { backgroundColor: C.primary, borderColor: C.primary }]}
                onPress={() => setSelectedCategoryFilter(null)}
              >
                <Text style={[styles.filterChipText, { color: !selectedCategoryFilter ? C.white : C.textSecondary }]}>All</Text>
              </TouchableOpacity>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.filterChip, { backgroundColor: C.bgCard, borderColor: C.border },
                    selectedCategoryFilter === cat.id && { backgroundColor: cat.color + '30', borderColor: cat.color },
                  ]}
                  onPress={() => setSelectedCategoryFilter(selectedCategoryFilter === cat.id ? null : cat.id)}
                >
                  <Text style={[styles.filterChipText, { color: selectedCategoryFilter === cat.id ? cat.color : C.textSecondary }]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <SectionList
            sections={groupedSections}
            keyExtractor={item => item.id}
            contentContainerStyle={[styles.listContent, groupedSections.length === 0 && { flex: 1 }]}
            showsVerticalScrollIndicator={false}
            stickySectionHeadersEnabled
            renderSectionHeader={({ section }) => (
              <View style={[styles.dayHeader, { backgroundColor: C.bg }]}>
                <Text style={[styles.dayHeaderTitle, { color: C.textPrimary }]}>{section.title}</Text>
                <View style={[styles.dayTotalPill, {
                  backgroundColor: section.dailyTotal >= 0 ? C.incomeDim : C.dangerDim,
                }]}>
                  <Text style={[styles.dayTotalText, { color: section.dailyTotal >= 0 ? C.income : C.expense }]}>
                    {section.dailyTotal > 0 ? '+' : ''}{formatCurrency(section.dailyTotal)}
                  </Text>
                </View>
              </View>
            )}
            renderSectionFooter={() => <View style={{ height: Spacing.sm }} />}
            renderItem={({ item: tx }) => {
              const cat = getCategoryById(tx.categoryId);
              return (
                <View style={[styles.txRow, { backgroundColor: C.bgCard }]}>
                  <View style={[styles.txIcon, { backgroundColor: (cat?.color || C.primary) + '20' }]}>
                    <MaterialIcons name={cat?.icon as any || 'receipt'} size={18} color={cat?.color || C.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.txDesc, { color: C.textPrimary }]} numberOfLines={1}>{tx.description}</Text>
                    <Text style={[styles.txDate, { color: C.textSecondary }]}>{cat?.name}</Text>
                  </View>
                  <Text style={[styles.txAmount, { color: tx.amount > 0 ? C.income : C.textPrimary }]}>
                    {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                  </Text>
                </View>
              );
            }}
            ListEmptyComponent={
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl }}>
                <MaterialIcons name={searchQuery ? 'search-off' : 'receipt-long'} size={52} color={C.textMuted} />
                <Text style={{ fontSize: FontSize.base, fontWeight: FontWeight.bold, color: C.textSecondary, marginTop: Spacing.md, textAlign: 'center' }}>
                  {searchQuery ? `No results for "${searchQuery}"` : 'No transactions found'}
                </Text>
                {searchQuery.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setSearchQuery('')}
                    style={{ marginTop: Spacing.md, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm, backgroundColor: C.primaryDim, borderRadius: Radius.full }}
                  >
                    <Text style={{ color: C.primaryLight, fontWeight: FontWeight.semibold, fontSize: FontSize.sm }}>Clear Search</Text>
                  </TouchableOpacity>
                )}
              </View>
            }
          />
        </>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.calNav}>
            <TouchableOpacity onPress={() => { if (calMonth === 0) { setCalYear(y => y - 1); setCalMonth(11); } else setCalMonth(m => m - 1); setSelectedDate(null); }} style={styles.calNavBtn}>
              <MaterialIcons name="chevron-left" size={24} color={C.textPrimary} />
            </TouchableOpacity>
            <Text style={[styles.calNavTitle, { color: C.textPrimary }]}>{MONTHS[calMonth]} {calYear}</Text>
            <TouchableOpacity onPress={() => { if (calMonth === 11) { setCalYear(y => y + 1); setCalMonth(0); } else setCalMonth(m => m + 1); setSelectedDate(null); }} style={styles.calNavBtn}>
              <MaterialIcons name="chevron-right" size={24} color={C.textPrimary} />
            </TouchableOpacity>
          </View>
          <View style={styles.calDayHeaders}>
            {DAYS.map(d => <Text key={d} style={[styles.calDayHeader, { color: C.textMuted }]}>{d}</Text>)}
          </View>
          <View style={styles.calGrid}>
            {Array.from({ length: firstDay }).map((_, i) => <View key={`e-${i}`} style={styles.calCell} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = getDateStr(day);
              const dayTxs = txDates[dateStr] || [];
              const isSelected = selectedDate === dateStr;
              const isToday = dateStr === now.toISOString().split('T')[0];
              const hasExpense = dayTxs.some(t => t.amount < 0);
              const hasIncome = dayTxs.some(t => t.amount > 0);
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.calCell, isSelected && { backgroundColor: C.primaryDim, borderWidth: 1, borderColor: C.primary }]}
                  onPress={() => setSelectedDate(isSelected ? null : dateStr)}
                >
                  <Text style={[styles.calDayNum, { color: C.textSecondary }, isToday && { color: C.primaryLight, fontWeight: FontWeight.bold }, isSelected && { color: C.primaryLight }]}>{day}</Text>
                  {(hasExpense || hasIncome) && (
                    <View style={styles.calDots}>
                      {hasExpense && <View style={[styles.calDot, { backgroundColor: C.expense }]} />}
                      {hasIncome && <View style={[styles.calDot, { backgroundColor: C.income }]} />}
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
          {selectedDate && (
            <View style={{ margin: Spacing.base }}>
              <Text style={[styles.calNavTitle, { color: C.textPrimary, marginBottom: Spacing.md, fontSize: FontSize.base }]}>{formatDate(selectedDate)}</Text>
              {calendarDayTxs.length === 0 ? (
                <Text style={{ fontSize: FontSize.sm, color: C.textMuted, textAlign: 'center' }}>No transactions on this day</Text>
              ) : (
                calendarDayTxs.map(tx => {
                  const cat = getCategoryById(tx.categoryId);
                  return (
                    <View key={tx.id} style={[styles.txRow, { backgroundColor: C.bgCard, marginBottom: Spacing.sm }]}>
                      <View style={[styles.txIcon, { backgroundColor: (cat?.color || C.primary) + '20' }]}>
                        <MaterialIcons name={cat?.icon as any || 'receipt'} size={18} color={cat?.color || C.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.txDesc, { color: C.textPrimary }]} numberOfLines={1}>{tx.description}</Text>
                        <Text style={[styles.txDate, { color: C.textSecondary }]}>{cat?.name}</Text>
                      </View>
                      <Text style={[styles.txAmount, { color: tx.amount > 0 ? C.income : C.textPrimary }]}>
                        {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                      </Text>
                    </View>
                  );
                })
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
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  iconBtn: {
    width: 34, height: 34, borderRadius: Radius.full,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  addBtn: { width: 34, height: 34, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },

  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    marginHorizontal: Spacing.base, marginBottom: Spacing.sm,
    borderRadius: Radius.lg, paddingHorizontal: Spacing.md, paddingVertical: 10,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: FontSize.sm, fontWeight: FontWeight.medium },

  filterBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    marginHorizontal: Spacing.base, marginBottom: Spacing.sm,
    borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: 5,
    borderWidth: 1, alignSelf: 'flex-start',
  },
  filterBadgeText: { fontSize: FontSize.xs, fontWeight: FontWeight.medium },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  dateModal: {
    borderTopLeftRadius: Radius.xxl, borderTopRightRadius: Radius.xxl,
    padding: Spacing.xl, borderTopWidth: 1,
  },
  dateModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xl },
  dateModalTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  dateLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, marginBottom: Spacing.sm },
  dateInput: {
    borderRadius: Radius.md, padding: Spacing.md, fontSize: FontSize.base,
    borderWidth: 1, marginBottom: Spacing.lg,
  },
  dateModalBtns: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.sm },
  clearBtn: { flex: 1, paddingVertical: Spacing.md, borderRadius: Radius.lg, borderWidth: 1, alignItems: 'center' },
  clearBtnText: { fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  applyBtn: { flex: 2, paddingVertical: Spacing.md, borderRadius: Radius.lg, alignItems: 'center' },
  applyBtnText: { fontSize: FontSize.base, color: '#FFFFFF', fontWeight: FontWeight.bold },

  toggleRow: {
    flexDirection: 'row', borderRadius: Radius.lg, padding: 4, marginBottom: Spacing.md,
  },
  toggleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: Spacing.sm, borderRadius: Radius.md, gap: 6,
  },
  toggleText: { fontSize: FontSize.sm, fontWeight: FontWeight.medium },

  filterScroll: { paddingHorizontal: Spacing.base, alignItems: 'center', gap: Spacing.sm, paddingBottom: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: Radius.full, borderWidth: 1,
  },
  filterChipText: { fontSize: FontSize.xs, fontWeight: FontWeight.medium },

  listContent: { paddingHorizontal: Spacing.base, paddingBottom: 24 },

  dayHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: Spacing.sm, paddingTop: Spacing.md,
  },
  dayHeaderTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  dayTotalPill: { paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.full },
  dayTotalText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },

  txRow: {
    flexDirection: 'row', alignItems: 'center', borderRadius: Radius.md,
    padding: Spacing.md, marginBottom: Spacing.sm, gap: Spacing.md,
  },
  txIcon: { width: 40, height: 40, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  txDesc: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, marginBottom: 2 },
  txDate: { fontSize: FontSize.xs },
  txAmount: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },

  calNav: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, marginBottom: Spacing.md,
  },
  calNavBtn: { padding: 8 },
  calNavTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  calDayHeaders: { flexDirection: 'row', paddingHorizontal: Spacing.base, marginBottom: Spacing.sm },
  calDayHeader: { width: CELL_SIZE_FALLBACK, textAlign: 'center', fontSize: FontSize.xs, fontWeight: FontWeight.medium },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.base, gap: Spacing.sm },
  calCell: { width: CELL_SIZE_FALLBACK, minHeight: CELL_SIZE_FALLBACK, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.sm, paddingVertical: 4 },
  calDayNum: { fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  calDots: { flexDirection: 'row', gap: 2, marginTop: 2 },
  calDot: { width: 4, height: 4, borderRadius: 2 },
});
