// Powered by OnSpace.AI
// Plaid Link screen — opens Plaid's hosted OAuth link flow in a WebView
// Supports both initial bank connection and re-link (ITEM_LOGIN_REQUIRED recovery)
import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import WebView from 'react-native-webview';
import { getSupabaseClient } from '@/template';
import { useFinancial } from '@/contexts/FinancialContext';
import { useAlert } from '@/template';
import { useTheme } from '@/contexts/ThemeContext';
import { FontSize, FontWeight, Spacing, Radius } from '@/constants/theme';

export default function PlaidLinkScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const { C } = useTheme();
  const { deviceId, connectBank } = useFinancial();

  // relink_item_id is present when this screen is opened for re-authentication
  const { relink_item_id, institution } = useLocalSearchParams<{
    relink_item_id?: string;
    institution?: string;
  }>();
  const isRelink = !!relink_item_id;

  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const handledRef = useRef(false);

  useEffect(() => {
    if (!deviceId) return;
    fetchLinkToken();
  }, [deviceId]);

  const fetchLinkToken = async () => {
    setLoading(true);
    setError(null);
    handledRef.current = false;
    try {
      const supabase = getSupabaseClient();
      // For re-link, include the item's access_token_item_id so Plaid enters update mode
      const body: Record<string, string> = { client_user_id: deviceId || 'anonymous' };
      if (relink_item_id) body.access_token_item_id = relink_item_id;

      const { data, error: fnError } = await supabase.functions.invoke('plaid-create-link-token', { body });

      if (fnError) {
        let msg = fnError.message;
        try {
          const { FunctionsHttpError } = await import('@supabase/supabase-js');
          if (fnError instanceof FunctionsHttpError) {
            const text = await fnError.context?.text();
            const parsed = JSON.parse(text || '{}');
            msg = parsed.error || text || msg;
          }
        } catch { /* ignore */ }
        setError(msg);
      } else if (data?.link_token) {
        setLinkToken(data.link_token);
      } else {
        setError('Failed to get link token from server.');
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  // Plaid hosted Link URL — same endpoint works for initial connect and update/re-link mode
  const plaidLinkUrl = linkToken
    ? `https://cdn.plaid.com/link/v2/stable/link.html?token=${linkToken}`
    : null;

  const handleWebViewMessage = async (event: any) => {
    if (handledRef.current) return;
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.action === 'plaid_link_success') {
        handledRef.current = true;
        setConnecting(true);
        const { public_token, metadata } = msg;
        const institutionName = metadata?.institution?.name || institution || 'Your Bank';
        const { error: connectErr } = await connectBank(public_token, institutionName);
        setConnecting(false);
        if (connectErr) {
          showAlert('Connection Failed', connectErr);
          handledRef.current = false;
        } else {
          const title = isRelink ? 'Bank Re-linked!' : 'Bank Connected!';
          const message = isRelink
            ? `${institutionName} has been re-authenticated successfully.`
            : `${institutionName} has been linked successfully.`;
          showAlert(title, message, [
            { text: 'View Dashboard', onPress: () => router.replace('/(tabs)') },
          ]);
        }
      } else if (msg.action === 'plaid_link_exit') {
        if (msg.error) {
          showAlert('Link Cancelled', msg.error.display_message || 'Bank linking was cancelled.');
        } else {
          router.back();
        }
      }
    } catch { /* not a JSON message */ }
  };

  // Inject JS to intercept Plaid Link events and forward them to React Native
  const injectedJS = `
    (function() {
      window.addEventListener('message', function(event) {
        try {
          var data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
          if (data && data.type === 'SUCCESS') {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              action: 'plaid_link_success',
              public_token: data.metadata.public_token,
              metadata: data.metadata
            }));
          } else if (data && data.type === 'EXIT') {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              action: 'plaid_link_exit',
              error: data.metadata ? data.metadata.status : null
            }));
          }
        } catch(e) {}
      }, false);
    })();
    true;
  `;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: C.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={C.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: C.textPrimary }]}>
            {isRelink ? 'Re-link Bank' : 'Connect Your Bank'}
          </Text>
          {isRelink && institution ? (
            <Text style={[styles.headerSub, { color: C.expense }]}>
              {institution} needs re-authentication
            </Text>
          ) : null}
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Re-link info banner */}
      {isRelink && !loading && !error && (
        <View style={[styles.relinkBanner, { backgroundColor: '#FF4D6A15', borderBottomColor: '#FF4D6A30' }]}>
          <MaterialIcons name="info-outline" size={16} color="#FF4D6A" />
          <Text style={{ flex: 1, fontSize: FontSize.xs, color: C.textSecondary, lineHeight: 18 }}>
            Your session expired. Sign in again to restore data access — your history will remain intact.
          </Text>
        </View>
      )}

      {loading && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={C.primary} />
          <Text style={[styles.loadingText, { color: C.textSecondary }]}>
            {isRelink ? 'Preparing re-authentication...' : 'Preparing secure connection...'}
          </Text>
        </View>
      )}

      {!loading && error && (
        <View style={styles.centered}>
          <View style={[styles.errorIcon, { backgroundColor: C.dangerDim }]}>
            <MaterialIcons name="error-outline" size={40} color={C.expense} />
          </View>
          <Text style={[styles.errorTitle, { color: C.textPrimary }]}>Connection Error</Text>
          <Text style={[styles.errorMsg, { color: C.textSecondary }]}>{error}</Text>
          <TouchableOpacity style={[styles.retryBtn, { backgroundColor: C.primary }]} onPress={fetchLinkToken}>
            <Text style={[styles.retryText, { color: C.white }]}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && plaidLinkUrl && (
        <>
          <WebView
            source={{ uri: plaidLinkUrl }}
            style={{ flex: 1, backgroundColor: C.bg }}
            onMessage={handleWebViewMessage}
            injectedJavaScript={injectedJS}
            javaScriptEnabled
            domStorageEnabled
            originWhitelist={['*']}
            onError={() => setError('Failed to load Plaid Link. Please check your connection.')}
          />
          {connecting && (
            <View style={[styles.overlay, { backgroundColor: C.bg + 'EE' }]}>
              <ActivityIndicator size="large" color={C.primary} />
              <Text style={[styles.loadingText, { color: C.textSecondary }]}>
                {isRelink ? 'Updating bank credentials...' : 'Linking your bank account...'}
              </Text>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold },
  headerSub: { fontSize: FontSize.xs, fontWeight: FontWeight.medium, marginTop: 2 },
  relinkBanner: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xxxl },
  loadingText: { fontSize: FontSize.base, marginTop: Spacing.lg, textAlign: 'center' },
  errorIcon: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.lg },
  errorTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, marginBottom: Spacing.sm },
  errorMsg: { fontSize: FontSize.sm, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xl },
  retryBtn: { paddingHorizontal: Spacing.xxxl, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  retryText: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center', justifyContent: 'center',
  },
});
