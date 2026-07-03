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

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { public_token, device_id, institution_name } = await req.json();

    if (!public_token || !device_id) {
      return new Response(JSON.stringify({ error: 'public_token and device_id are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Exchange public token for access token
    const exchangeRes = await fetch(`${PLAID_BASE_URL}/item/public_token/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: PLAID_CLIENT_ID,
        secret: PLAID_SECRET,
        public_token,
      }),
    });

    const exchangeData = await exchangeRes.json();

    if (!exchangeRes.ok) {
      console.error('Plaid exchange error:', JSON.stringify(exchangeData));
      return new Response(JSON.stringify({ error: `Plaid: ${exchangeData.error_message || 'Token exchange failed'}` }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { access_token, item_id } = exchangeData;

    // Upsert on item_id — this handles both:
    //   1. New bank: inserts a fresh row (multi-bank support — multiple rows per device_id allowed)
    //   2. Re-link: updates access_token for the same item_id (ITEM_LOGIN_REQUIRED recovery)
    const { error: dbError } = await supabaseAdmin
      .from('plaid_items')
      .upsert(
        {
          device_id,
          access_token,
          item_id,
          institution_name: institution_name || 'Your Bank',
          error_code: null, // Clear any previous error on successful re-link
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'item_id' }
      );

    if (dbError) {
      console.error('DB error:', dbError);
      return new Response(JSON.stringify({ error: `DB: ${dbError.message}` }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Token exchanged and stored — device: ${device_id}, item: ${item_id}, institution: ${institution_name}`);
    return new Response(JSON.stringify({ success: true, item_id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    console.error('Server error:', e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
