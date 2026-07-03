# FinanceVault — Project Metadata

## Overview

| Field | Value |
|---|---|
| **App Name** | FinanceVault |
| **Platform** | React Native (Expo) |
| **Language** | TypeScript |
| **Router** | Expo Router (file-based, tab layout) |
| **Theme** | Dark (default) / Light (toggleable) |
| **Backend** | Mock data only (no live bank connection) |
| **Last Updated** | 2026-07-02 |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native + Expo SDK |
| Navigation | Expo Router v5 |
| State Management | React Context (FinancialContext, ThemeContext) |
| Icons | `@expo/vector-icons` (MaterialIcons) |
| Notifications | `expo-notifications` (lazy-loaded) |
| File Export | `expo-file-system`, `expo-sharing` (lazy-loaded) |
| PDF Generation | `expo-print` (lazy-loaded) |
| Safe Area | `react-native-safe-area-context` |
| Splash Screen | `expo-splash-screen` |

---

## Screens

### Tab Screens (`app/(tabs)/`)

| File | Title | Description |
|---|---|---|
| `index.tsx` | Dashboard | Account balances, net worth, recent transactions, quick actions, branded FinanceVault header |
| `transactions.tsx` | Transactions | Day-grouped list, calendar view, live search, category filter, date range filter, CSV & PDF export |
| `budget.tsx` | Budget | Month navigation, category spend vs. limit bars, 6-month trend charts, copy-to-next-month |
| `bills.tsx` | Bills & Income | Recurring bills list + calendar, recurring income section, mark paid/received, summary cards |
| `savings.tsx` | Goals | Savings goals with progress bars, allocate funds, deadline tracking |
| `settings.tsx` | Settings | Dark/light mode toggle, notification test, app info |

### Modal Screens (`app/`)

| File | Description |
|---|---|
| `add-transaction.tsx` | Form to add income or expense transaction |
| `add-bill.tsx` | Form to add a recurring bill with icon/color picker |
| `add-category.tsx` | Form to create a custom budget category |
| `add-goal.tsx` | Form to create a new savings goal |
| `budget-detail.tsx` | Detail view for a single budget category |

---

## Data Model

### Interfaces (`constants/mockData.ts`)

| Interface | Key Fields |
|---|---|
| `Account` | id, name, type (checking/savings/credit), balance, lastFour, bank, color |
| `Transaction` | id, date (YYYY-MM-DD), description, amount (negative=expense), categoryId, accountId, merchant? |
| `Category` | id, name, icon, color, budget?, isCustom? |
| `Bill` | id, name, amount, dueDay (1–31), categoryId, isAutoPay, isPaid?, icon, color |
| `BudgetEntry` | categoryId, limit |
| `SavingsGoal` | id, name, targetAmount, currentAmount, deadline, icon, color, createdAt |
| `RecurringIncome` | id, name, amount, dayOfMonth, icon, color, isReceived?, category |

### Mock Data Counts

| Dataset | Count |
|---|---|
| Accounts | 3 (Checking, Savings, Credit Card) |
| Transactions | 30 (spanning Jun–Jul 2026) |
| Default Categories | 11 |
| Bills | 8 |
| Savings Goals | 3 |
| Recurring Income | 4 |
| Default Budgets | 8 |

---

## Context API (`contexts/FinancialContext.tsx`)

### State
`accounts`, `transactions`, `categories`, `bills`, `budgets`, `savingsGoals`, `recurringIncome`, `isConnected`, `isSyncing`

### Key Methods

| Method | Description |
|---|---|
| `connectBank()` | Simulates 2.2s bank sync, loads mock data |
| `addTransaction(t)` | Prepends new transaction |
| `addCategory(c)` / `deleteCategory(id)` | Manage custom categories |
| `addBill(b)` / `updateBill(b)` / `deleteBill(id)` / `markBillPaid(id)` | Bill CRUD + notification scheduling |
| `setBudget(categoryId, limit)` / `deleteBudget(categoryId)` | Upsert/remove budget entries |
| `getSpentForCategory(id, year?, month?)` | Calculate spending for any month |
| `getUpcomingBills()` | Returns bills sorted by days until due |
| `getMonthlyTrends(months?)` | Returns income/expense/net per month for last N months |
| `addSavingsGoal` / `updateSavingsGoal` / `deleteSavingsGoal` / `allocateToGoal` | Goals CRUD |
| `addRecurringIncome` / `deleteRecurringIncome` / `markIncomeReceived` | Income CRUD |

---

## Theme System (`constants/theme.ts`, `contexts/ThemeContext.tsx`)

- **Two palettes**: `DarkColors` (default, `#0D0B1E` base) and `LightColors`
- **Accent**: Electric purple `#6C5CE7` / light `#A29BFE`
- **Semantic tokens**: `bg`, `bgCard`, `bgElevated`, `bgOverlay`, `textPrimary`, `textSecondary`, `textMuted`, `border`, `primary`, `primaryLight`, `primaryDim`, `income`, `expense`, `incomeDim`, `dangerDim`, `warning`, `warningDim`, `white`
- **Toggle**: `useTheme()` hook returns `{ C, isDark, toggle }`
- **Applied globally** via `ThemeProvider` in `app/_layout.tsx`

---

## Notifications (`services/notificationService.ts`)

- **Trigger**: On app start and when a bill is added/updated
- **Schedule**: 3 days and 1 day before each bill's due date
- **Cancel**: When a bill is marked paid or deleted
- **Lazy-loaded**: All `expo-notifications` imports are dynamic (`await import(...)`) to prevent SSR crashes
- **Test button**: Available in Settings tab

---

## Export Features

| Format | Trigger | Contents |
|---|---|---|
| CSV | Transactions header icon | Date, description, category, amount, account — filtered by active date range & search |
| PDF | Transactions header icon (red) | Monthly summary: income/expenses/net, top 5 spending categories, full transaction table |

---

## Key Architectural Decisions

### SSR Safety Pattern
All native modules (`expo-notifications`, `expo-file-system`, `expo-sharing`, `expo-print`) are **lazily imported** inside async handlers/effects to prevent Expo Router's Node.js SSR renderer from crashing:
```ts
const Print = await import('expo-print');
```

### Static Dates in Mock Data
All mock transaction dates are **hardcoded strings** (`'2026-07-02'`) — no `new Date()` at module level — to avoid SSR evaluation errors.

### State Initialization
`useState` calls use **lazy initializer functions** for any value requiring `new Date()`:
```ts
const [calYear, setCalYear] = useState(() => new Date().getFullYear());
```

---

## Assets

| File | Purpose |
|---|---|
| `assets/images/icon.png` | App icon (iOS, Android, Web favicon) |
| `assets/images/splash.png` | Full-screen 9:16 splash screen |
| `assets/images/finance-hero.png` | Dashboard hero image |

### App Icon & Splash Config (`app.json`)
- **Icon**: `./assets/images/icon.png`
- **Android adaptive**: foreground `icon.png`, background `#0D0B1E`
- **Splash**: `contain` resize mode, `imageWidth: 200`, background `#0D0B1E`

---

## File Structure

```
app/
  (tabs)/
    _layout.tsx         # Tab bar config (6 tabs)
    index.tsx           # Dashboard
    transactions.tsx    # Transactions (list + calendar)
    budget.tsx          # Budget tracker
    bills.tsx           # Bills & recurring income
    savings.tsx         # Savings goals
    settings.tsx        # Settings & theme toggle
  _layout.tsx           # Root layout (providers + splash)
  add-bill.tsx          # Modal: add bill
  add-category.tsx      # Modal: add category
  add-transaction.tsx   # Modal: add transaction
  add-goal.tsx          # Modal: add savings goal
  budget-detail.tsx     # Modal: budget category detail

assets/images/          # App icon, splash, hero image

constants/
  theme.ts              # Design tokens, color palettes, typography
  mockData.ts           # All interfaces + mock datasets

contexts/
  FinancialContext.tsx  # Global financial state + CRUD
  ThemeContext.tsx      # Dark/light mode toggle + persistence

services/
  notificationService.ts  # Bill due-date push notifications

babel.config.js         # Expo preset with api.cache(true)
app.json                # Expo config: icon, splash, plugins
```
