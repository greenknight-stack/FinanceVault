// Powered by OnSpace.AI
import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import {
  Account, Transaction, Category, Bill, BudgetEntry, SavingsGoal, RecurringIncome,
  DEFAULT_CATEGORIES, MOCK_BILLS, DEFAULT_BUDGETS, MOCK_SAVINGS_GOALS, MOCK_RECURRING_INCOME
} from '@/constants/mockData';
import { getSupabaseClient } from '@/template';

// Notification helpers are lazily imported inside handlers to prevent SSR crashes
async function lazyScheduleBill(bill: Bill) {
  const { scheduleBillNotifications } = await import('@/services/notificationService');
  scheduleBillNotifications(bill);
}
async function lazyCancelBill(billId: string) {
  const { cancelBillNotifications } = await import('@/services/notificationService');
  cancelBillNotifications(billId);
}

// Generate a stable device ID stored in async storage
async function getDeviceId(): Promise<string> {
  const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
  const KEY = 'fv_device_id';
  let id = await AsyncStorage.getItem(KEY);
  if (!id) {
    id = `dev_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    await AsyncStorage.setItem(KEY, id);
  }
  return id;
}

export interface PlaidItemError {
  item_id: string;
  institution_name: string;
  error_code: string;
  display_message: string;
}

interface MonthlyTrend {
  month: string;
  year: number;
  income: number;
  expenses: number;
  net: number;
}

interface FinancialContextType {
  accounts: Account[];
  transactions: Transaction[];
  categories: Category[];
  bills: Bill[];
  budgets: BudgetEntry[];
  savingsGoals: SavingsGoal[];
  recurringIncome: RecurringIncome[];
  isConnected: boolean;
  isSyncing: boolean;
  syncError: string | null;
  deviceId: string | null;
  itemErrors: PlaidItemError[];
  institutionCount: number;
  connectBank: (publicToken: string, institutionName: string) => Promise<{ error: string | null }>;
  disconnectBank: () => Promise<void>;
  syncData: () => Promise<void>;
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  addCategory: (c: Omit<Category, 'id'>) => void;
  deleteCategory: (id: string) => void;
  addBill: (b: Omit<Bill, 'id'>) => void;
  updateBill: (b: Bill) => void;
  deleteBill: (id: string) => void;
  markBillPaid: (id: string) => void;
  setBudget: (categoryId: string, limit: number) => void;
  deleteBudget: (categoryId: string) => void;
  copyBudgetToNextMonth: () => void;
  getSpentForCategory: (categoryId: string, year?: number, month?: number) => number;
  getUpcomingBills: () => (Bill & { daysUntilDue: number })[];
  getMonthlyTrends: (months?: number) => MonthlyTrend[];
  addSavingsGoal: (g: Omit<SavingsGoal, 'id' | 'createdAt'>) => void;
  updateSavingsGoal: (g: SavingsGoal) => void;
  deleteSavingsGoal: (id: string) => void;
  allocateToGoal: (id: string, amount: number) => void;
  addRecurringIncome: (r: Omit<RecurringIncome, 'id'>) => void;
  deleteRecurringIncome: (id: string) => void;
  markIncomeReceived: (id: string) => void;
  totalBalance: number;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

export function FinancialProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [bills, setBills] = useState<Bill[]>(MOCK_BILLS);
  const [budgets, setBudgets] = useState<BudgetEntry[]>(DEFAULT_BUDGETS);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(MOCK_SAVINGS_GOALS);
  const [recurringIncome, setRecurringIncome] = useState<RecurringIncome[]>(MOCK_RECURRING_INCOME);
  const [isConnected, setIsConnected] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<PlaidItemError[]>([]);
  const [institutionCount, setInstitutionCount] = useState(0);

  // Initialize device ID and check for existing connection
  useEffect(() => {
    getDeviceId().then(async (id) => {
      setDeviceId(id);
      // Check if already linked
      const supabase = getSupabaseClient();
      const { data } = await supabase
        .from('plaid_items')
        .select('id')
        .eq('device_id', id)
        .limit(1);
      if (data && data.length > 0) {
        // Already connected — auto-sync
        await doSync(id);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    import('@/services/notificationService').then(({ requestNotificationPermissions, scheduleAllBillNotifications }) => {
      requestNotificationPermissions().then(granted => {
        if (granted) scheduleAllBillNotifications(MOCK_BILLS);
      });
    }).catch(() => {});
  }, []);

  const doSync = async (devId: string) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.functions.invoke('plaid-get-data', {
        body: { device_id: devId },
      });
      if (error) {
        let msg = error.message;
        const { FunctionsHttpError } = await import('@supabase/supabase-js');
        if (error instanceof FunctionsHttpError) {
          try {
            const text = await error.context?.text();
            const parsed = JSON.parse(text || '{}');
            msg = parsed.error || text || msg;
          } catch { /* ignore */ }
        }
        setSyncError(msg);
        setIsSyncing(false);
        return;
      }
      if (data?.accounts) setAccounts(data.accounts);
      if (data?.transactions) {
        const sorted = [...data.transactions].sort((a: Transaction, b: Transaction) =>
          b.date.localeCompare(a.date)
        );
        setTransactions(sorted);
      }
      if (data?.item_errors) setItemErrors(data.item_errors);
      if (typeof data?.institution_count === 'number') setInstitutionCount(data.institution_count);
      setIsConnected(true);
    } catch (e) {
      setSyncError(String(e));
    } finally {
      setIsSyncing(false);
    }
  };

  const connectBank = useCallback(async (publicToken: string, institutionName: string): Promise<{ error: string | null }> => {
    if (!deviceId) return { error: 'Device ID not ready. Please try again.' };
    setIsSyncing(true);
    setSyncError(null);
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.functions.invoke('plaid-exchange-token', {
        body: { public_token: publicToken, device_id: deviceId, institution_name: institutionName },
      });
      if (error) {
        let msg = error.message;
        const { FunctionsHttpError } = await import('@supabase/supabase-js');
        if (error instanceof FunctionsHttpError) {
          try {
            const text = await error.context?.text();
            const parsed = JSON.parse(text || '{}');
            msg = parsed.error || text || msg;
          } catch { /* ignore */ }
        }
        setIsSyncing(false);
        return { error: msg };
      }
      await doSync(deviceId);
      return { error: null };
    } catch (e) {
      setIsSyncing(false);
      return { error: String(e) };
    }
  }, [deviceId]);

  const disconnectBank = useCallback(async () => {
    if (!deviceId) return;
    const supabase = getSupabaseClient();
    await supabase.from('plaid_items').delete().eq('device_id', deviceId);
    setAccounts([]);
    setTransactions([]);
    setIsConnected(false);
    setSyncError(null);
    setItemErrors([]);
    setInstitutionCount(0);
  }, [deviceId]);

  const syncData = useCallback(async () => {
    if (!deviceId) return;
    await doSync(deviceId);
  }, [deviceId]);

  const addTransaction = useCallback((t: Omit<Transaction, 'id'>) => {
    setTransactions(prev => [{ ...t, id: `t_${Date.now()}` }, ...prev]);
  }, []);

  const addCategory = useCallback((c: Omit<Category, 'id'>) => {
    setCategories(prev => [...prev, { ...c, id: `cat_${Date.now()}`, isCustom: true }]);
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    setBudgets(prev => prev.filter(b => b.categoryId !== id));
  }, []);

  const addBill = useCallback((b: Omit<Bill, 'id'>) => {
    const newB: Bill = { ...b, id: `b_${Date.now()}` };
    setBills(prev => [...prev, newB].sort((a, c) => a.dueDay - c.dueDay));
    lazyScheduleBill(newB);
  }, []);

  const updateBill = useCallback((b: Bill) => {
    setBills(prev => prev.map(item => item.id === b.id ? b : item));
    lazyScheduleBill(b);
  }, []);

  const deleteBill = useCallback((id: string) => {
    setBills(prev => prev.filter(b => b.id !== id));
    lazyCancelBill(id);
  }, []);

  const markBillPaid = useCallback((id: string) => {
    setBills(prev => prev.map(b => b.id === id ? { ...b, isPaid: true } : b));
    lazyCancelBill(id);
  }, []);

  const setBudget = useCallback((categoryId: string, limit: number) => {
    setBudgets(prev => {
      const exists = prev.find(b => b.categoryId === categoryId);
      if (exists) return prev.map(b => b.categoryId === categoryId ? { ...b, limit } : b);
      return [...prev, { categoryId, limit }];
    });
  }, []);

  const deleteBudget = useCallback((categoryId: string) => {
    setBudgets(prev => prev.filter(b => b.categoryId !== categoryId));
  }, []);

  const copyBudgetToNextMonth = useCallback(() => {}, []);

  const addRecurringIncome = useCallback((r: Omit<RecurringIncome, 'id'>) => {
    setRecurringIncome(prev => [...prev, { ...r, id: `ri_${Date.now()}` }].sort((a, b) => a.dayOfMonth - b.dayOfMonth));
  }, []);

  const deleteRecurringIncome = useCallback((id: string) => {
    setRecurringIncome(prev => prev.filter(r => r.id !== id));
  }, []);

  const markIncomeReceived = useCallback((id: string) => {
    setRecurringIncome(prev => prev.map(r => r.id === id ? { ...r, isReceived: true } : r));
  }, []);

  const addSavingsGoal = useCallback((g: Omit<SavingsGoal, 'id' | 'createdAt'>) => {
    setSavingsGoals(prev => [...prev, {
      ...g, id: `sg_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    }]);
  }, []);

  const updateSavingsGoal = useCallback((g: SavingsGoal) => {
    setSavingsGoals(prev => prev.map(item => item.id === g.id ? g : item));
  }, []);

  const deleteSavingsGoal = useCallback((id: string) => {
    setSavingsGoals(prev => prev.filter(g => g.id !== id));
  }, []);

  const allocateToGoal = useCallback((id: string, amount: number) => {
    setSavingsGoals(prev => prev.map(g =>
      g.id === id ? { ...g, currentAmount: Math.min(g.targetAmount, g.currentAmount + amount) } : g
    ));
  }, []);

  const getSpentForCategory = useCallback((categoryId: string, year?: number, month?: number): number => {
    const now = new Date();
    const y = year !== undefined ? year : now.getFullYear();
    const m = month !== undefined ? month : now.getMonth();
    const startStr = `${y}-${String(m + 1).padStart(2, '0')}-01`;
    const endStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(new Date(y, m + 1, 0).getDate()).padStart(2, '0')}`;
    return transactions
      .filter(t => t.categoryId === categoryId && t.amount < 0 && t.date >= startStr && t.date <= endStr)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [transactions]);

  const getUpcomingBills = useCallback(() => {
    const today = new Date();
    const currentDay = today.getDate();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    return bills
      .filter(b => !b.isPaid)
      .map(b => ({
        ...b,
        daysUntilDue: b.dueDay >= currentDay
          ? b.dueDay - currentDay
          : (daysInMonth - currentDay) + b.dueDay,
      }))
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  }, [bills]);

  const getMonthlyTrends = useCallback((monthCount: number = 6): MonthlyTrend[] => {
    const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const now = new Date();
    const result: MonthlyTrend[] = [];
    for (let i = monthCount - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      const startStr = `${year}-${String(month + 1).padStart(2, '0')}-01`;
      const endStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(new Date(year, month + 1, 0).getDate()).padStart(2, '0')}`;
      const monthTxs = transactions.filter(t => t.date >= startStr && t.date <= endStr);
      const income = monthTxs.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
      const expenses = monthTxs.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
      result.push({ month: MONTH_NAMES[month], year, income, expenses, net: income - expenses });
    }
    return result;
  }, [transactions]);

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <FinancialContext.Provider value={{
      accounts, transactions, categories, bills, budgets, savingsGoals,
      isConnected, isSyncing, syncError, deviceId, itemErrors, institutionCount,
      connectBank, disconnectBank, syncData,
      addTransaction, addCategory, deleteCategory,
      addBill, updateBill, deleteBill, markBillPaid,
      setBudget, deleteBudget, copyBudgetToNextMonth,
      getSpentForCategory, getUpcomingBills, getMonthlyTrends,
      addSavingsGoal, updateSavingsGoal, deleteSavingsGoal, allocateToGoal,
      recurringIncome, addRecurringIncome, deleteRecurringIncome, markIncomeReceived,
      totalBalance,
    }}>
      {children}
    </FinancialContext.Provider>
  );
}

export function useFinancial() {
  const ctx = useContext(FinancialContext);
  if (!ctx) throw new Error('useFinancial must be used within FinancialProvider');
  return ctx;
}
