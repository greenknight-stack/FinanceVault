// Powered by OnSpace.AI
import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';
import { useFinancial } from '@/contexts/FinancialContext';
import { useAlert } from '@/template';
import { useTheme } from '@/contexts/ThemeContext';

export default function SettingsScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C, isDark, toggleTheme } = useTheme();
  const { categories, deleteCategory, isConnected, syncData, disconnectBank, isSyncing, itemErrors, institutionCount } = useFinancial();

  const customCategories = categories.filter(c => c.isCustom);
  const defaultCategories = categories.filter(c => !c.isCustom);

  const handleDeleteCategory = (id: string, name: string) => {
    showAlert('Delete Category', `Remove "${name}"? Transactions in this category will be unaffected.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(id) },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: C.textPrimary }]}>Settings</Text>
        </View>

        {/* Appearance */}
        <Text style={[styles.sectionLabel, { color: C.textMuted }]}>APPEARANCE</Text>
        <View style={[styles.section, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <View style={styles.row}>
            <View style={[styles.rowIconWrap, { backgroundColor: C.primaryDim }]}>
              <MaterialIcons name={isDark ? 'dark-mode' : 'light-mode'} size={20} color={C.primaryLight} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: C.textPrimary }]}>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
              <Text style={[styles.rowSub, { color: C.textSecondary }]}>{isDark ? 'Switch to light theme' : 'Switch to dark theme'}</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: C.bgOverlay, true: C.primary }}
              thumbColor={isDark ? C.primaryLight : C.textMuted}
            />
          </View>
        </View>

        {/* Bank Connection */}
        <Text style={[styles.sectionLabel, { color: C.textMuted }]}>BANK CONNECTION</Text>
        <View style={[styles.section, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <View style={styles.row}>
            <View style={[styles.rowIconWrap, { backgroundColor: C.primaryDim }]}>
              <MaterialIcons name="account-balance" size={20} color={C.primaryLight} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: C.textPrimary }]}>Bank Accounts</Text>
              <Text style={[styles.rowSub, { color: C.textSecondary }]}>
                {isConnected
                  ? `${institutionCount} institution${institutionCount !== 1 ? 's' : ''} linked`
                  : 'No bank connected'}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.statusBadge, { backgroundColor: isConnected ? C.incomeDim : C.dangerDim }]}
              onPress={isConnected ? undefined : () => router.push('/plaid-link')}
            >
              <Text style={[styles.statusText, { color: isConnected ? C.income : C.expense }]}>
                {isConnected ? 'Connected' : 'Connect'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Per-item re-link warnings */}
          {itemErrors.map((err) => (
            <TouchableOpacity
              key={err.item_id}
              style={[styles.row, { borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.dangerDim + '40' }]}
              onPress={() => router.push({ pathname: '/plaid-link', params: { relink_item_id: err.item_id, institution: err.institution_name } })}
            >
              <View style={[styles.rowIconWrap, { backgroundColor: C.dangerDim }]}>
                <MaterialIcons name="warning" size={20} color={C.expense} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: C.expense }]}>{err.institution_name} needs re-link</Text>
                <Text style={[styles.rowSub, { color: C.textSecondary }]}>{err.display_message || err.error_code}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={C.expense} />
            </TouchableOpacity>
          ))}

          {isConnected && (
            <>
              {/* Link Another Bank */}
              <TouchableOpacity
                style={[styles.row, { borderTopWidth: 1, borderTopColor: C.border }]}
                onPress={() => router.push('/plaid-link')}
              >
                <View style={[styles.rowIconWrap, { backgroundColor: C.incomeDim }]}>
                  <MaterialIcons name="add-circle-outline" size={20} color={C.income} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: C.income }]}>Link Another Bank</Text>
                  <Text style={[styles.rowSub, { color: C.textSecondary }]}>Connect an additional institution</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color={C.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.row, { borderTopWidth: 1, borderTopColor: C.border }]}
                onPress={() => syncData()}
                disabled={isSyncing}
              >
                <View style={[styles.rowIconWrap, { backgroundColor: C.primaryDim }]}>
                  <MaterialIcons name="sync" size={20} color={C.primaryLight} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: C.textPrimary }]}>Refresh Data</Text>
                  <Text style={[styles.rowSub, { color: C.textSecondary }]}>{isSyncing ? 'Syncing...' : 'Pull latest transactions & balances'}</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color={C.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.row, { borderTopWidth: 1, borderTopColor: C.border }]}
                onPress={() => showAlert('Disconnect All Banks', 'This will remove all bank links and clear all transaction data.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Disconnect', style: 'destructive', onPress: () => disconnectBank() },
                ])}
              >
                <View style={[styles.rowIconWrap, { backgroundColor: C.dangerDim }]}>
                  <MaterialIcons name="link-off" size={20} color={C.expense} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: C.expense }]}>Disconnect All Banks</Text>
                  <Text style={[styles.rowSub, { color: C.textSecondary }]}>Unlink all connected accounts</Text>
                </View>
                <MaterialIcons name="chevron-right" size={20} color={C.textMuted} />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Notifications */}
        <Text style={[styles.sectionLabel, { color: C.textMuted }]}>ALERTS & NOTIFICATIONS</Text>
        <View style={[styles.section, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          {[
            { icon: 'notifications-active', title: 'Bill Due Reminders', sub: '3 days & 1 day before due date', enabled: true },
            { icon: 'warning', title: 'Over Budget Alerts', sub: 'When spending exceeds 90%', enabled: true },
            { icon: 'trending-down', title: 'Large Transactions', sub: 'Transactions over $200', enabled: false },
          ].map((item, idx) => (
            <View key={idx} style={[styles.row, idx > 0 && { borderTopWidth: 1, borderTopColor: C.border }]}>
              <View style={[styles.rowIconWrap, { backgroundColor: C.primaryDim }]}>
                <MaterialIcons name={item.icon as any} size={20} color={C.primaryLight} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: C.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.rowSub, { color: C.textSecondary }]}>{item.sub}</Text>
              </View>
              <View style={[styles.toggle, { backgroundColor: C.bgOverlay }, item.enabled && { backgroundColor: C.primary }]}>
                <View style={[styles.toggleKnob, { backgroundColor: C.textMuted }, item.enabled && { backgroundColor: C.white, alignSelf: 'flex-end' }]} />
              </View>
            </View>
          ))}
          <TouchableOpacity
            style={[styles.row, { borderTopWidth: 1, borderTopColor: C.border }]}
            onPress={async () => {
              const { sendTestNotification } = await import('@/services/notificationService');
              const ok = await sendTestNotification();
              if (ok) {
                showAlert('Notification Sent', 'A test notification was delivered. On a real device it will appear in your notification tray.');
              } else {
                showAlert('Permission Required', 'Please enable notifications for this app in your device settings, then try again.');
              }
            }}
          >
            <View style={[styles.rowIconWrap, { backgroundColor: C.income + '20' }]}>
              <MaterialIcons name="send" size={20} color={C.income} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowTitle, { color: C.textPrimary }]}>Test Notification</Text>
              <Text style={[styles.rowSub, { color: C.textSecondary }]}>Send a test alert to verify permissions</Text>
            </View>
            <MaterialIcons name="chevron-right" size={20} color={C.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: C.textMuted }]}>CATEGORIES</Text>
          <TouchableOpacity onPress={() => router.push('/add-category')}>
            <Text style={[styles.addLink, { color: C.primaryLight }]}>+ Add New</Text>
          </TouchableOpacity>
        </View>

        {customCategories.length > 0 && (
          <View style={[styles.section, { backgroundColor: C.bgCard, borderColor: C.border }]}>
            <Text style={[styles.subSectionLabel, { color: C.textMuted, borderBottomColor: C.border }]}>Custom</Text>
            {customCategories.map((cat, idx) => (
              <View key={cat.id} style={[styles.catRow, idx > 0 && { borderTopWidth: 1, borderTopColor: C.border }]}>
                <View style={[styles.catIconWrap, { backgroundColor: cat.color + '20' }]}>
                  <MaterialIcons name={cat.icon as any} size={18} color={cat.color} />
                </View>
                <Text style={[styles.catName, { color: C.textPrimary }]}>{cat.name}</Text>
                <View style={{ flex: 1 }} />
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteCategory(cat.id, cat.name)}>
                  <MaterialIcons name="delete-outline" size={18} color={C.expense} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <View style={[styles.section, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          <Text style={[styles.subSectionLabel, { color: C.textMuted, borderBottomColor: C.border }]}>Default</Text>
          {defaultCategories.map((cat, idx) => (
            <View key={cat.id} style={[styles.catRow, idx > 0 && { borderTopWidth: 1, borderTopColor: C.border }]}>
              <View style={[styles.catIconWrap, { backgroundColor: cat.color + '20' }]}>
                <MaterialIcons name={cat.icon as any} size={18} color={cat.color} />
              </View>
              <Text style={[styles.catName, { color: C.textPrimary }]}>{cat.name}</Text>
            </View>
          ))}
        </View>

        {/* App Info */}
        <Text style={[styles.sectionLabel, { color: C.textMuted }]}>APP</Text>
        <View style={[styles.section, { backgroundColor: C.bgCard, borderColor: C.border }]}>
          {[
            { icon: 'privacy-tip', title: 'Privacy Policy', sub: 'How we handle your data' },
            { icon: 'security', title: 'Security', sub: '256-bit AES encryption' },
            { icon: 'info-outline', title: 'Version', sub: '1.0.0' },
          ].map((item, idx) => (
            <View key={idx} style={[styles.row, idx > 0 && { borderTopWidth: 1, borderTopColor: C.border }]}>
              <View style={[styles.rowIconWrap, { backgroundColor: C.primaryDim }]}>
                <MaterialIcons name={item.icon as any} size={20} color={C.primaryLight} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: C.textPrimary }]}>{item.title}</Text>
                <Text style={[styles.rowSub, { color: C.textSecondary }]}>{item.sub}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={C.textMuted} />
            </View>
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: Spacing.base, paddingTop: Spacing.base, paddingBottom: Spacing.lg },
  headerTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold },
  sectionLabel: {
    fontSize: FontSize.xs, fontWeight: FontWeight.bold,
    paddingHorizontal: Spacing.base, marginBottom: Spacing.sm, letterSpacing: 1,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: Spacing.base },
  addLink: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  subSectionLabel: {
    fontSize: FontSize.xs, fontWeight: FontWeight.medium,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1,
  },
  section: {
    borderRadius: Radius.lg, marginHorizontal: Spacing.base,
    marginBottom: Spacing.lg, overflow: 'hidden', borderWidth: 1,
  },
  row: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md, minHeight: 56 },
  rowIconWrap: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, marginBottom: 2 },
  rowSub: { fontSize: FontSize.xs },
  statusBadge: { paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full },
  statusText: { fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  toggle: { width: 44, height: 24, borderRadius: 12, justifyContent: 'center', paddingHorizontal: 2 },
  toggleKnob: { width: 20, height: 20, borderRadius: 10 },
  catRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md },
  catIconWrap: { width: 36, height: 36, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  catName: { fontSize: FontSize.sm, fontWeight: FontWeight.medium },
  deleteBtn: { padding: 4 },
});
