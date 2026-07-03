// Powered by OnSpace.AI
export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit';
  balance: number;
  lastFour: string;
  bank: string;
  color: string;
}

export interface Transaction {
  id: string;
  date: string; // ISO date string
  description: string;
  amount: number; // negative = expense, positive = income
  categoryId: string;
  accountId: string;
  merchant?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  budget?: number;
  isCustom?: boolean;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDay: number; // day of month
  categoryId: string;
  isAutoPay: boolean;
  isPaid?: boolean;
  icon: string;
  color: string;
}

export interface BudgetEntry {
  categoryId: string;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // ISO date
  icon: string;
  color: string;
  createdAt: string;
}

// Default Categories
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', icon: 'restaurant', color: '#E17055' },
  { id: 'transport', name: 'Transport', icon: 'directions-car', color: '#0984E3' },
  { id: 'shopping', name: 'Shopping', icon: 'shopping-bag', color: '#A29BFE' },
  { id: 'housing', name: 'Housing', icon: 'home', color: '#6C5CE7' },
  { id: 'health', name: 'Health', icon: 'local-hospital', color: '#00C896' },
  { id: 'entertainment', name: 'Entertainment', icon: 'movie', color: '#FD79A8' },
  { id: 'utilities', name: 'Utilities', icon: 'wifi', color: '#FDCB6E' },
  { id: 'fitness', name: 'Fitness', icon: 'fitness-center', color: '#55EFC4' },
  { id: 'travel', name: 'Travel', icon: 'flight', color: '#74B9FF' },
  { id: 'income', name: 'Income', icon: 'savings', color: '#00C896' },
  { id: 'other', name: 'Other', icon: 'more-horiz', color: '#8080A8' },
];

// Mock Accounts
export const MOCK_ACCOUNTS: Account[] = [
  {
    id: 'acc1',
    name: 'Checking',
    type: 'checking',
    balance: 4812.50,
    lastFour: '4521',
    bank: 'Chase Bank',
    color: '#6C5CE7',
  },
  {
    id: 'acc2',
    name: 'Savings',
    type: 'savings',
    balance: 18340.00,
    lastFour: '8834',
    bank: 'Chase Bank',
    color: '#00C896',
  },
  {
    id: 'acc3',
    name: 'Credit Card',
    type: 'credit',
    balance: -1240.80,
    lastFour: '2291',
    bank: 'Amex',
    color: '#FF4D6A',
  },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 't1', date: '2026-07-02', description: 'Whole Foods Market', amount: -89.42, categoryId: 'food', accountId: 'acc1', merchant: 'Whole Foods' },
  { id: 't2', date: '2026-07-02', description: 'Salary Deposit', amount: 3800.00, categoryId: 'income', accountId: 'acc1' },
  { id: 't3', date: '2026-07-01', description: 'Netflix', amount: -15.99, categoryId: 'entertainment', accountId: 'acc3', merchant: 'Netflix' },
  { id: 't4', date: '2026-07-01', description: 'Shell Gas Station', amount: -62.10, categoryId: 'transport', accountId: 'acc1', merchant: 'Shell' },
  { id: 't5', date: '2026-06-30', description: 'Amazon Purchase', amount: -134.50, categoryId: 'shopping', accountId: 'acc3', merchant: 'Amazon' },
  { id: 't6', date: '2026-06-30', description: 'Starbucks', amount: -6.75, categoryId: 'food', accountId: 'acc3', merchant: 'Starbucks' },
  { id: 't7', date: '2026-06-29', description: 'Planet Fitness', amount: -24.99, categoryId: 'fitness', accountId: 'acc1', merchant: 'Planet Fitness' },
  { id: 't8', date: '2026-06-28', description: 'CVS Pharmacy', amount: -38.20, categoryId: 'health', accountId: 'acc1', merchant: 'CVS' },
  { id: 't9', date: '2026-06-27', description: 'Chipotle', amount: -14.85, categoryId: 'food', accountId: 'acc3', merchant: 'Chipotle' },
  { id: 't10', date: '2026-06-27', description: 'Uber', amount: -22.40, categoryId: 'transport', accountId: 'acc3', merchant: 'Uber' },
  { id: 't11', date: '2026-06-26', description: 'Spotify', amount: -9.99, categoryId: 'entertainment', accountId: 'acc3', merchant: 'Spotify' },
  { id: 't12', date: '2026-06-25', description: 'Target', amount: -76.30, categoryId: 'shopping', accountId: 'acc3', merchant: 'Target' },
  { id: 't13', date: '2026-06-25', description: 'Electric Bill', amount: -94.50, categoryId: 'utilities', accountId: 'acc1', merchant: 'Con Edison' },
  { id: 't14', date: '2026-06-24', description: 'Trader Joes', amount: -55.60, categoryId: 'food', accountId: 'acc1', merchant: "Trader Joe's" },
  { id: 't15', date: '2026-06-23', description: 'Apple App Store', amount: -4.99, categoryId: 'entertainment', accountId: 'acc3', merchant: 'Apple' },
  { id: 't16', date: '2026-06-22', description: 'Freelance Payment', amount: 650.00, categoryId: 'income', accountId: 'acc1' },
  { id: 't17', date: '2026-06-21', description: 'Rent Payment', amount: -1800.00, categoryId: 'housing', accountId: 'acc1' },
  { id: 't18', date: '2026-06-20', description: 'McDonalds', amount: -11.30, categoryId: 'food', accountId: 'acc3', merchant: "McDonald's" },
  { id: 't19', date: '2026-06-19', description: 'Gym Supplement', amount: -45.00, categoryId: 'fitness', accountId: 'acc3', merchant: 'GNC' },
  { id: 't20', date: '2026-06-18', description: 'Delta Airlines', amount: -320.00, categoryId: 'travel', accountId: 'acc3', merchant: 'Delta' },
  { id: 't21', date: '2026-06-18', description: 'Salary Deposit', amount: 3800.00, categoryId: 'income', accountId: 'acc1' },
  { id: 't22', date: '2026-06-17', description: 'Panera Bread', amount: -18.50, categoryId: 'food', accountId: 'acc3', merchant: 'Panera' },
  { id: 't23', date: '2026-06-16', description: 'Home Depot', amount: -67.80, categoryId: 'shopping', accountId: 'acc1', merchant: 'Home Depot' },
  { id: 't24', date: '2026-06-15', description: 'Internet Bill', amount: -59.99, categoryId: 'utilities', accountId: 'acc1', merchant: 'Comcast' },
  { id: 't25', date: '2026-06-14', description: 'Walgreens', amount: -22.15, categoryId: 'health', accountId: 'acc3', merchant: 'Walgreens' },
  { id: 't26', date: '2026-06-13', description: 'Lyft', amount: -17.60, categoryId: 'transport', accountId: 'acc3', merchant: 'Lyft' },
  { id: 't27', date: '2026-06-12', description: 'Whole Foods Market', amount: -102.30, categoryId: 'food', accountId: 'acc1', merchant: 'Whole Foods' },
  { id: 't28', date: '2026-06-11', description: 'Hulu', amount: -17.99, categoryId: 'entertainment', accountId: 'acc3', merchant: 'Hulu' },
  { id: 't29', date: '2026-06-10', description: 'Doctor Copay', amount: -30.00, categoryId: 'health', accountId: 'acc1', merchant: 'Clinic' },
  { id: 't30', date: '2026-06-07', description: 'Salary Deposit', amount: 3800.00, categoryId: 'income', accountId: 'acc1' },
];

export const MOCK_BILLS: Bill[] = [
  { id: 'b1', name: 'Rent', amount: 1800.00, dueDay: 1, categoryId: 'housing', isAutoPay: false, icon: 'home', color: '#6C5CE7' },
  { id: 'b2', name: 'Electric', amount: 94.50, dueDay: 8, categoryId: 'utilities', isAutoPay: true, icon: 'bolt', color: '#FDCB6E' },
  { id: 'b3', name: 'Internet', amount: 59.99, dueDay: 12, categoryId: 'utilities', isAutoPay: true, icon: 'wifi', color: '#74B9FF' },
  { id: 'b4', name: 'Netflix', amount: 15.99, dueDay: 14, categoryId: 'entertainment', isAutoPay: true, icon: 'tv', color: '#FF4D6A' },
  { id: 'b5', name: 'Spotify', amount: 9.99, dueDay: 17, categoryId: 'entertainment', isAutoPay: true, icon: 'music-note', color: '#00C896' },
  { id: 'b6', name: 'Planet Fitness', amount: 24.99, dueDay: 20, categoryId: 'fitness', isAutoPay: true, icon: 'fitness-center', color: '#55EFC4' },
  { id: 'b7', name: 'Car Insurance', amount: 148.00, dueDay: 22, categoryId: 'transport', isAutoPay: false, icon: 'directions-car', color: '#0984E3' },
  { id: 'b8', name: 'Hulu', amount: 17.99, dueDay: 25, categoryId: 'entertainment', isAutoPay: true, icon: 'ondemand-video', color: '#A29BFE' },
];

export const MOCK_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'sg1',
    name: 'Emergency Fund',
    targetAmount: 10000,
    currentAmount: 4200,
    deadline: '2027-03-01',
    icon: 'security',
    color: '#00C896',
    createdAt: '2026-07-02',
  },
  {
    id: 'sg2',
    name: 'Vacation to Japan',
    targetAmount: 3500,
    currentAmount: 1100,
    deadline: '2026-12-01',
    icon: 'flight',
    color: '#74B9FF',
    createdAt: '2026-07-02',
  },
  {
    id: 'sg3',
    name: 'New MacBook Pro',
    targetAmount: 2500,
    currentAmount: 2500,
    deadline: '2026-06-01',
    icon: 'laptop',
    color: '#A29BFE',
    createdAt: '2026-07-02',
  },
];

export interface RecurringIncome {
  id: string;
  name: string;
  amount: number;
  dayOfMonth: number; // expected receipt day
  icon: string;
  color: string;
  isReceived?: boolean;
  category: string; // e.g. 'Salary', 'Freelance'
}

export const MOCK_RECURRING_INCOME: RecurringIncome[] = [
  { id: 'ri1', name: 'Monthly Salary', amount: 3800.00, dayOfMonth: 1, icon: 'account-balance', color: '#00C896', category: 'Salary', isReceived: true },
  { id: 'ri2', name: 'Mid-Month Salary', amount: 3800.00, dayOfMonth: 18, icon: 'account-balance', color: '#00C896', category: 'Salary', isReceived: true },
  { id: 'ri3', name: 'Freelance Projects', amount: 650.00, dayOfMonth: 22, icon: 'work', color: '#74B9FF', category: 'Freelance', isReceived: false },
  { id: 'ri4', name: 'Investment Dividends', amount: 120.00, dayOfMonth: 28, icon: 'trending-up', color: '#A29BFE', category: 'Investments', isReceived: false },
];

export const DEFAULT_BUDGETS: BudgetEntry[] = [
  { categoryId: 'food', limit: 600 },
  { categoryId: 'transport', limit: 200 },
  { categoryId: 'shopping', limit: 300 },
  { categoryId: 'entertainment', limit: 100 },
  { categoryId: 'health', limit: 150 },
  { categoryId: 'fitness', limit: 80 },
  { categoryId: 'utilities', limit: 200 },
  { categoryId: 'housing', limit: 1900 },
];
