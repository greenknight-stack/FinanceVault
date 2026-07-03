import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

const PLAID_CLIENT_ID = Deno.env.get('PLAID_CLIENT_ID') ?? '';
const PLAID_SECRET = Deno.env.get('PLAID_SECRET') ?? '';
const PLAID_ENV = Deno.env.get('PLAID_ENV') ?? 'sandbox';

const PLAID_BASE_URL = PLAID_ENV === 'production'
  ? 'https://production.plaid.com'
  : PLAID_ENV === 'development'
  ? 'https://development.plaid.com'
  : 'https://sandbox.plaid.com';

const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// ─── Category Mapping ───────────────────────────────────────────────────────
// Maps Plaid's primary + detailed categories to FinanceVault category IDs.
// Priority: personal_finance_category.detailed → legacy category array → fallback

function mapDetailedCategory(detailed: string | null | undefined): string | null {
  if (!detailed) return null;
  const d = detailed.toLowerCase();

  // Income
  if (d.includes('payroll') || d.includes('wages') || d.includes('salary')) return 'income';
  if (d.includes('tax_refund') || d.includes('government_benefits')) return 'income';
  if (d.includes('investment_income') || d.includes('interest_earned')) return 'income';
  if (d.includes('transfer_in') || d.includes('incoming_transfer')) return 'income';

  // Food & Drink
  if (d.includes('restaurants') || d.includes('fast_food') || d.includes('coffee') || d.includes('cafes')) return 'food';
  if (d.includes('food_and_drink') || d.includes('groceries') || d.includes('supermarkets')) return 'food';
  if (d.includes('beer') || d.includes('wine') || d.includes('bars')) return 'food';
  if (d.includes('bakeries') || d.includes('food_delivery')) return 'food';

  // Transport
  if (d.includes('taxis') || d.includes('rideshare') || d.includes('uber') || d.includes('lyft')) return 'transport';
  if (d.includes('gas_station') || d.includes('fuel') || d.includes('parking')) return 'transport';
  if (d.includes('public_transit') || d.includes('bus') || d.includes('subway') || d.includes('train')) return 'transport';
  if (d.includes('car_rental') || d.includes('toll') || d.includes('auto_service')) return 'transport';

  // Travel
  if (d.includes('airlines') || d.includes('flights') || d.includes('airports')) return 'travel';
  if (d.includes('hotels') || d.includes('lodging') || d.includes('vacation_rental')) return 'travel';
  if (d.includes('travel_agency') || d.includes('travel_insurance')) return 'travel';

  // Shopping
  if (d.includes('clothing') || d.includes('apparel') || d.includes('shoes')) return 'shopping';
  if (d.includes('electronics') || d.includes('computers') || d.includes('appliances')) return 'shopping';
  if (d.includes('online_shopping') || d.includes('amazon') || d.includes('department_stores')) return 'shopping';
  if (d.includes('sporting_goods') || d.includes('home_furnishings') || d.includes('furniture')) return 'shopping';
  if (d.includes('pharmacy') && !d.includes('health')) return 'shopping';

  // Entertainment
  if (d.includes('movies') || d.includes('theatre') || d.includes('concerts') || d.includes('events')) return 'entertainment';
  if (d.includes('streaming') || d.includes('video_streaming') || d.includes('music_streaming')) return 'entertainment';
  if (d.includes('video_games') || d.includes('gambling') || d.includes('arcades')) return 'entertainment';
  if (d.includes('arts') || d.includes('museums') || d.includes('amusement_park')) return 'entertainment';
  if (d.includes('books') || d.includes('newspapers') || d.includes('magazines')) return 'entertainment';
  if (d.includes('cable') || d.includes('satellite_tv')) return 'entertainment';

  // Health & Medical
  if (d.includes('doctor') || d.includes('physician') || d.includes('hospital')) return 'health';
  if (d.includes('dental') || d.includes('vision') || d.includes('optician')) return 'health';
  if (d.includes('health_insurance') || d.includes('medical_insurance')) return 'health';
  if (d.includes('pharmacy') || d.includes('drug_store')) return 'health';
  if (d.includes('mental_health') || d.includes('therapy')) return 'health';
  if (d.includes('medical') || d.includes('healthcare')) return 'health';

  // Fitness
  if (d.includes('gym') || d.includes('fitness') || d.includes('yoga') || d.includes('pilates')) return 'fitness';
  if (d.includes('sports_club') || d.includes('recreational_sports')) return 'fitness';

  // Utilities
  if (d.includes('utilities') || d.includes('electric') || d.includes('gas_bill')) return 'utilities';
  if (d.includes('water') || d.includes('trash') || d.includes('sewage')) return 'utilities';
  if (d.includes('internet') || d.includes('broadband') || d.includes('cable_internet')) return 'utilities';
  if (d.includes('phone') || d.includes('mobile') || d.includes('wireless')) return 'utilities';
  if (d.includes('home_security') || d.includes('security_system')) return 'utilities';

  // Subscriptions
  if (d.includes('subscription') || d.includes('software') || d.includes('saas')) return 'subscriptions';
  if (d.includes('membership') || d.includes('dues')) return 'subscriptions';
  if (d.includes('netflix') || d.includes('spotify') || d.includes('apple')) return 'subscriptions';
  if (d.includes('amazon_prime') || d.includes('hulu') || d.includes('disney')) return 'subscriptions';

  // Housing
  if (d.includes('rent') || d.includes('mortgage') || d.includes('lease')) return 'housing';
  if (d.includes('property_tax') || d.includes('hoa') || d.includes('homeowners')) return 'housing';
  if (d.includes('home_improvement') || d.includes('hardware') || d.includes('plumber')) return 'housing';

  // Transfers & Payments
  if (d.includes('credit_card_payment') || d.includes('loan_payment') || d.includes('bill_payment')) return 'transfer';
  if (d.includes('transfer') || d.includes('payment') || d.includes('zelle') || d.includes('venmo')) return 'transfer';
  if (d.includes('paypal') || d.includes('cash_app') || d.includes('wire_transfer')) return 'transfer';
  if (d.includes('atm') || d.includes('cash_withdrawal')) return 'transfer';

  // Education
  if (d.includes('tuition') || d.includes('student_loan') || d.includes('school')) return 'education';
  if (d.includes('university') || d.includes('college') || d.includes('courses')) return 'education';

  return null;
}

function mapLegacyCategory(plaidCategories: string[] | null | undefined): string {
  if (!plaidCategories || plaidCategories.length === 0) return 'other';
  const primary = (plaidCategories[0] || '').toLowerCase();
  const detail = (plaidCategories[1] || '').toLowerCase();
  const sub = (plaidCategories[2] || '').toLowerCase();

  // Income
  if (primary === 'transfer' && (detail.includes('payroll') || detail.includes('deposit'))) return 'income';
  if (primary === 'transfer' && detail === 'income') return 'income';

  // Food
  if (primary === 'food and drink') {
    if (detail.includes('grocery') || detail.includes('supermarket')) return 'food';
    return 'food';
  }

  // Transport
  if (primary === 'travel') {
    if (detail.includes('taxi') || detail.includes('ride') || detail.includes('car service')) return 'transport';
    if (detail.includes('gas') || detail.includes('fuel') || detail.includes('parking')) return 'transport';
    if (detail.includes('bus') || detail.includes('subway') || detail.includes('train') || detail.includes('transit')) return 'transport';
    if (detail.includes('airline') || detail.includes('flight') || detail.includes('airport')) return 'travel';
    if (detail.includes('hotel') || detail.includes('lodging') || detail.includes('accommodation')) return 'travel';
    if (detail.includes('rental') && !detail.includes('car service')) return 'travel';
    return 'transport';
  }

  // Shopping
  if (primary === 'shops') {
    if (detail.includes('clothing') || detail.includes('apparel')) return 'shopping';
    if (detail.includes('electronic') || detail.includes('computer')) return 'shopping';
    if (detail.includes('supermarket') || detail.includes('grocery')) return 'food';
    return 'shopping';
  }

  // Recreation & Entertainment
  if (primary === 'recreation') {
    if (detail.includes('gym') || detail.includes('fitness') || detail.includes('sport')) return 'fitness';
    if (detail.includes('arts') || detail.includes('music') || detail.includes('entertainment')) return 'entertainment';
    return 'entertainment';
  }

  // Entertainment / Streaming / Media
  if (primary === 'service') {
    if (detail.includes('subscription') || detail.includes('streaming') || sub.includes('subscription')) return 'subscriptions';
    if (detail.includes('gym') || detail.includes('fitness')) return 'fitness';
    if (detail.includes('internet') || detail.includes('phone') || detail.includes('utilities') || detail.includes('telecom')) return 'utilities';
    if (detail.includes('insurance')) return 'other';
    if (detail.includes('streaming') || detail.includes('music') || detail.includes('video')) return 'entertainment';
    return 'other';
  }

  // Healthcare
  if (primary === 'healthcare' || primary === 'medical') {
    if (detail.includes('pharmacy') || detail.includes('drug')) return 'health';
    return 'health';
  }

  // Payment / Transfer
  if (primary === 'payment') return 'transfer';
  if (primary === 'transfer') return 'transfer';
  if (primary === 'bank charges') return 'other';
  if (primary === 'interest') return 'other';
  if (primary === 'tax') return 'other';

  return 'other';
}

function mapPlaidCategory(
  personalFinanceCategory: { primary?: string; detailed?: string } | null | undefined,
  legacyCategories: string[] | null | undefined,
  amount: number
): string {
  // Income: amount < 0 in Plaid means money coming in
  if (amount < 0) {
    const pfc = personalFinanceCategory?.primary?.toLowerCase() ?? '';
    if (pfc === 'income' || pfc === 'transfer_in' || pfc === 'loan_payments') return 'income';
  }

  // Try detailed personal_finance_category first (highest accuracy)
  if (personalFinanceCategory?.detailed) {
    const mapped = mapDetailedCategory(personalFinanceCategory.detailed);
    if (mapped) return mapped;
  }

  // Fallback to primary personal_finance_category
  if (personalFinanceCategory?.primary) {
    const p = personalFinanceCategory.primary.toLowerCase();
    if (p === 'food_and_drink') return 'food';
    if (p === 'transportation') return 'transport';
    if (p === 'travel') return 'travel';
    if (p === 'general_merchandise' || p === 'shops') return 'shopping';
    if (p === 'entertainment') return 'entertainment';
    if (p === 'medical') return 'health';
    if (p === 'home_improvement') return 'housing';
    if (p === 'rent_and_utilities') {
      const det = (personalFinanceCategory.detailed || '').toLowerCase();
      if (det.includes('phone') || det.includes('internet') || det.includes('cable') || det.includes('utilities')) return 'utilities';
      return 'housing';
    }
    if (p === 'transfer_out' || p === 'loan_payments') return 'transfer';
    if (p === 'income' || p === 'transfer_in') return 'income';
    if (p === 'government_and_non_profit') return 'other';
  }

  // Final fallback: legacy Plaid category array
  return mapLegacyCategory(legacyCategories);
}

// ─── Account color palette ───────────────────────────────────────────────────
const ACCOUNT_COLORS: Record<string, string> = {
  depository: '#6C5CE7',
  credit: '#FF4D6A',
  investment: '#00C896',
  loan: '#FDCB6E',
  mortgage: '#FDCB6E',
  brokerage: '#00C896',
  other: '#8080A8',
};

// ─── Main handler ─────────────────────────────────────────────────────────────
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { device_id } = await req.json();

    if (!device_id) {
      return new Response(JSON.stringify({ error: 'device_id is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Retrieve ALL access tokens for this device (multi-bank support)
    const { data: items, error: dbError } = await supabaseAdmin
      .from('plaid_items')
      .select('id, access_token, institution_name, item_id')
      .eq('device_id', device_id);

    if (dbError || !items || items.length === 0) {
      return new Response(JSON.stringify({ error: 'No linked bank found for this device' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const allAccounts: any[] = [];
    const allTransactions: any[] = [];
    const itemErrors: { item_id: string; institution_name: string; error_code: string; display_message: string }[] = [];

    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Process each linked bank in parallel
    await Promise.all(items.map(async (item: any) => {
      const { access_token, institution_name, item_id } = item;

      // ── Fetch accounts ──────────────────────────────────────────────────
      const accountsRes = await fetch(`${PLAID_BASE_URL}/accounts/get`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: PLAID_CLIENT_ID, secret: PLAID_SECRET, access_token }),
      });
      const accountsData = await accountsRes.json();

      if (!accountsRes.ok) {
        const errCode = accountsData.error_code || 'UNKNOWN_ERROR';
        const errMsg = accountsData.display_message || accountsData.error_message || 'Failed to fetch accounts';
        console.error(`Plaid accounts error for item ${item_id}:`, JSON.stringify(accountsData));

        // Record the error for this item
        itemErrors.push({ item_id, institution_name: institution_name || 'Bank', error_code: errCode, display_message: errMsg });

        // Persist error_code to DB so the app can surface re-link prompts
        await supabaseAdmin
          .from('plaid_items')
          .update({ error_code: errCode, updated_at: new Date().toISOString() })
          .eq('item_id', item_id);
        return; // Skip transactions for this item
      }

      // Clear any previously stored error on successful fetch
      await supabaseAdmin
        .from('plaid_items')
        .update({ error_code: null, updated_at: new Date().toISOString() })
        .eq('item_id', item_id);

      const mappedAccounts = accountsData.accounts.map((a: any) => ({
        id: a.account_id,
        name: a.name,
        type: a.type === 'depository'
          ? (a.subtype === 'savings' ? 'savings' : 'checking')
          : a.type === 'credit' ? 'credit'
          : a.type === 'investment' ? 'investment'
          : 'checking',
        balance: a.type === 'credit'
          ? -(a.balances.current ?? 0)
          : (a.balances.available ?? a.balances.current ?? 0),
        lastFour: a.mask || '????',
        bank: institution_name || 'Bank',
        color: ACCOUNT_COLORS[a.type] || ACCOUNT_COLORS.other,
        item_id,
      }));
      allAccounts.push(...mappedAccounts);

      // ── Fetch transactions ─────────────────────────────────────────────
      const txRes = await fetch(`${PLAID_BASE_URL}/transactions/get`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: PLAID_CLIENT_ID,
          secret: PLAID_SECRET,
          access_token,
          start_date: startDate,
          end_date: endDate,
          options: { count: 250, offset: 0, include_personal_finance_category: true },
        }),
      });
      const txData = await txRes.json();

      if (!txRes.ok) {
        console.error(`Plaid transactions error for item ${item_id}:`, JSON.stringify(txData));
        // Don't add to itemErrors again — accounts fetched OK, transactions failed
        return;
      }

      const mappedTx = txData.transactions.map((t: any) => ({
        id: t.transaction_id,
        date: t.date,
        description: t.name || t.merchant_name || 'Unknown',
        // Plaid convention: positive amount = money leaving account (debit), negative = credit
        amount: t.amount > 0 ? -t.amount : Math.abs(t.amount),
        categoryId: mapPlaidCategory(t.personal_finance_category, t.category, t.amount),
        accountId: t.account_id,
        merchant: t.merchant_name || undefined,
      }));
      allTransactions.push(...mappedTx);
    }));

    console.log(
      `Fetched ${allAccounts.length} accounts and ${allTransactions.length} transactions ` +
      `from ${items.length} institution(s) for device: ${device_id}. ` +
      `Item errors: ${itemErrors.length}`
    );

    return new Response(
      JSON.stringify({
        accounts: allAccounts,
        transactions: allTransactions,
        item_errors: itemErrors,
        institution_count: items.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('Server error:', e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
