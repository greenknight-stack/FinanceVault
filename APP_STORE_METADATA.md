# FinanceVault — Apple App Store Metadata

## App Information

| Field | Value |
|---|---|
| **App Name** | FinanceVault — Budget & Finance |
| **Subtitle** | Real Bank Sync, Bills & Goals |
| **Bundle ID** | com.yourcompany.financevault |
| **SKU** | FINANCEVAULT-001 |
| **Primary Language** | English (U.S.) |
| **Category** | Finance |
| **Secondary Category** | Productivity |
| **Content Rating** | 4+ |
| **Price** | Free |

---

## App Description

### Short Description (30 chars max — for search)
`Budget, Bills & Bank Sync`

### Promotional Text (170 chars max — shown above description, updateable without new build)
Connect your real bank accounts via Plaid. Track every dollar, manage recurring bills, crush savings goals, and export beautiful financial reports — all in one place.

### Full Description (4,000 chars max)

```
FinanceVault is your all-in-one personal finance companion — sleek, powerful, and built for people who want total clarity over their money.

Connect your real bank accounts in seconds and watch your transactions, balances, and spending patterns sync automatically. Link multiple institutions to see your complete financial picture in one place.

──────────────────────────
REAL BANK CONNECTION (PLAID)
──────────────────────────
• Securely connect your bank, credit union, or brokerage via Plaid
• Read-only, 256-bit encrypted access — we can never move your money
• Link multiple banks and accounts in a single dashboard
• Automatic re-link flow if your bank session expires
• Supports thousands of US financial institutions

──────────────────────────
DASHBOARD
──────────────────────────
Get a bird's-eye view of your finances the moment you open the app. See your total net worth, all linked account balances, and recent transactions at a glance. Monthly income vs. spending summary keeps you oriented at all times.

──────────────────────────
SMART TRANSACTION TRACKING
──────────────────────────
• Last 90 days of real transactions synced automatically
• Day-grouped transaction list with daily spend totals
• Calendar view — tap any date to see what you spent
• Live search — instantly filter by merchant or description
• Filter by category, date range, or custom search
• 60+ Plaid category mappings for accurate auto-categorization
• 11 built-in spending categories with color-coded icons
• Add unlimited custom categories

──────────────────────────
BUDGET MANAGEMENT
──────────────────────────
• Set monthly limits for each spending category
• Visual progress bars show how much of each budget is used
• Navigate past and future months to review historical budgets
• 6-month trend charts — see your income, expenses, and net cash flow over time
• Copy your budget setup from month to month

──────────────────────────
BILLS & RECURRING INCOME
──────────────────────────
• Track all recurring bills with due-date alerts
• Color-coded urgency indicators (due today, tomorrow, within 5 days)
• Auto-pay flagging so you never forget what's automatic
• Mark bills as paid with one tap
• Recurring income section — log salary, freelance, dividends and more
• Mark income as received to track what has and hasn't arrived
• Calendar view shows bills and income on their expected dates
• Monthly summary: total bills, expected income, and net monthly flow

──────────────────────────
SAVINGS GOALS
──────────────────────────
• Create goals with a name, target amount, and deadline
• Visual progress bars and percentage tracking
• Allocate funds toward a goal with a single tap
• Color-coded goal cards for easy identification

──────────────────────────
EXPORT & REPORTS
──────────────────────────
• Export transactions as CSV — filter by date range before exporting
• Generate PDF monthly reports with income/expense summary, top spending categories, and a full transaction table
• Share reports via email, AirDrop, Files, or any app

──────────────────────────
PUSH NOTIFICATIONS
──────────────────────────
• Get reminded 3 days and 1 day before each bill is due
• Notifications are automatically cancelled when you mark a bill as paid

──────────────────────────
DESIGN
──────────────────────────
• Elegant dark theme with electric purple accents
• Full light mode support — toggle anytime in Settings
• Smooth, native feel throughout

FinanceVault puts you in control of your financial story — beautifully.
```

---

## Keywords (100 chars max, comma-separated)

```
budget,finance,bank sync,plaid,bills,spending,tracker,savings,goals,money,expenses,transactions
```

---

## Support & URLs

| Field | Value |
|---|---|
| **Support URL** | https://yourwebsite.com/support |
| **Marketing URL** | https://yourwebsite.com/financevault |
| **Privacy Policy URL** | https://yourwebsite.com/privacy |

---

## App Review Information

| Field | Value |
|---|---|
| **Contact First Name** | [Your First Name] |
| **Contact Last Name** | [Your Last Name] |
| **Contact Phone** | [Your Phone Number] |
| **Contact Email** | [Your Email] |

### Notes for App Review Team

```
FinanceVault uses Plaid (https://plaid.com) for secure, read-only bank 
account connection. No login or user account is required — the app identifies 
devices anonymously.

TO REVIEW WITHOUT A REAL BANK:
  1. Launch the app — you will see the "Connect Your Bank" onboarding screen.
  2. Tap "Connect Bank Account".
  3. In the Plaid Link flow, tap "Continue" → select any institution 
     → use Plaid Sandbox test credentials:
       Username: user_good
       Password: pass_good
  4. After linking, all real app features become available:
     Transactions, Budget, Bills, Savings Goals, Settings.

No special review credentials are needed beyond the Plaid sandbox flow above.
All Plaid API calls are server-side (Edge Functions) — API keys are never 
exposed client-side.

PERMISSIONS REQUESTED:
  • Push Notifications — for bill due-date reminders (user can decline)

DATA HANDLING:
  • Bank access tokens are stored server-side only (Supabase/OnSpace Cloud)
  • The app never stores or transmits raw bank credentials
  • All Plaid data access is read-only
```

---

## Age Rating Questionnaire

| Question | Answer |
|---|---|
| Made for Kids | No |
| Unrestricted Web Access | No (WebView used only for Plaid Link hosted UI) |
| Violence | None |
| Cartoon Violence | None |
| Sexual Content | None |
| Profanity | None |
| Alcohol, Tobacco, Drugs | None |
| Gambling | None |
| Horror | None |
| Medical/Health | None |
| **Final Rating** | **4+** |

---

## Screenshots Required

Apple requires screenshots for all device sizes you support.

| Device | Size | Required |
|---|---|---|
| iPhone 16 Pro Max | 1320 × 2868 px | ✅ Required |
| iPhone 16 Pro | 1206 × 2622 px | ✅ Required |
| iPhone SE (3rd gen) | 750 × 1334 px | Optional |
| iPad Pro 13" (M4) | 2064 × 2752 px | Required if supporting iPad |

### Recommended Screenshot Sequence (6 max)

1. **Dashboard** — Connected state with real account balances, net worth card, and bank logo
2. **Plaid Connect** — Link bank screen showing the secure connection flow
3. **Transactions List** — Day-grouped real transactions with search bar active
4. **Budget Screen** — Category progress bars with 6-month trend chart
5. **Bills & Income** — Upcoming bills + recurring income section
6. **PDF Export** — Monthly report share sheet

### Screenshot Tips
- Use the dark theme for most screenshots (strongest visual impact)
- Add 1–2 light mode screenshots to show versatility
- Overlay short captions (e.g. "Your real bank. Zero passwords stored.")
- Blur or replace real account numbers in screenshots before submission

---

## App Preview Video (Optional, 15–30 sec)

Suggested flow:
1. Open app → Dashboard with connected real accounts
2. Plaid Link → select bank → sandbox credentials → success
3. Transactions screen → real transactions auto-categorized → live search
4. Budget screen → progress bars filled from real spending
5. Bills screen → mark a bill as paid
6. Export PDF → share sheet appears

---

## Version Release Notes (What's New)

### Version 1.0.0
```
Welcome to FinanceVault!

• Connect your real bank accounts via Plaid (read-only, 256-bit encrypted)
• Link multiple institutions — all accounts in one dashboard
• Smart auto-categorization using 60+ Plaid category mappings
• Last 90 days of transactions synced automatically
• Dashboard with total net worth and monthly income/spending summary
• Day-grouped transaction list and calendar view
• Live search and category filters
• Monthly budget management with 6-month trend charts
• Recurring bills tracker with push notification reminders
• Recurring income tracker with mark-received status
• Savings goals with visual progress bars
• CSV and PDF export with date-range filtering
• Dark and light mode support
• Automatic re-link flow for expired bank sessions
```

---

## Plaid Integration Compliance Notes

> **Required for App Store review when using Plaid:**

- FinanceVault uses [Plaid](https://plaid.com) under Plaid's standard developer agreement.
- All Plaid API calls are made server-side via Edge Functions — the Plaid secret key is never shipped in the client app binary.
- The app uses Plaid Link's hosted WebView (`cdn.plaid.com/link/v2/stable/link.html`) for the bank connection UI — this is Plaid's official mobile link flow.
- Access tokens are stored in a secured server-side database (Supabase/OnSpace Cloud) with row-level security.
- The app requests only `transactions` product scope (read-only).
- No `auth`, `identity`, or `assets` products are requested.

---

## Localization (Future)

| Language | Status |
|---|---|
| English (U.S.) | ✅ Primary |
| Spanish | Planned |
| French | Planned |
| German | Planned |

---

## App Store Checklist

- [ ] App icon 1024×1024 px (no alpha, no rounded corners — Apple adds them)
- [ ] Screenshots uploaded for required device sizes (account numbers blurred)
- [ ] Privacy Policy URL live, accessible, and covers Plaid data usage
- [ ] Support URL live and accessible
- [ ] Bundle ID registered in Apple Developer portal
- [ ] App signed with Distribution certificate
- [ ] Provisioning profile created for App Store distribution
- [ ] `expo-notifications` entitlements configured (push notifications)
- [ ] `NSUserNotificationUsageDescription` set in `app.json` infoPlist
- [ ] WebView usage noted in App Review notes (Plaid Link hosted UI)
- [ ] Plaid account in good standing with production access (if submitting production build)
- [ ] Version and build number set in `app.json`
- [ ] `.env` / Edge Function secrets configured for production Plaid environment (`PLAID_ENV=production`)
- [ ] `eas build --platform ios --profile production` run successfully
- [ ] Binary uploaded via EAS or Xcode / Transporter
- [ ] App Review notes filled in (including Plaid sandbox test credentials)
- [ ] Age rating questionnaire completed

---

## EAS Build Command Reference

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo account
eas login

# Configure EAS (first time)
eas build:configure

# Build for iOS App Store
eas build --platform ios --profile production

# Submit to App Store Connect
eas submit --platform ios
```

---

## app.json Fields to Update Before Submission

```json
{
  "expo": {
    "name": "FinanceVault",
    "slug": "financevault",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.yourcompany.financevault",
      "buildNumber": "1",
      "supportsTablet": true,
      "infoPlist": {
        "NSUserNotificationUsageDescription": "FinanceVault sends reminders when your bills are due.",
        "NSFaceIDUsageDescription": "Used to securely authenticate your Plaid bank connection."
      }
    }
  }
}
```

---

## Privacy Policy — Required Disclosures (Checklist)

The Privacy Policy URL must cover the following data practices:

- [ ] **Plaid data**: What Plaid data is accessed (account names, balances, transactions), how it is stored, how long it is retained
- [ ] **Device identifier**: Anonymous device ID used to associate bank tokens — no personal info collected
- [ ] **Bank access tokens**: Stored server-side only, never in the client app, deleted on user disconnect
- [ ] **Push notifications**: Notification permission usage (bill reminders only)
- [ ] **No data selling**: Confirm financial data is never sold or shared with advertisers
- [ ] **Data deletion**: How users can request deletion of their bank connection and associated data
