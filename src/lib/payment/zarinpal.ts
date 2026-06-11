/**
 * Zarinpal Sandbox Payment Gateway
 * 
 * Sandbox docs: https://sandbox.zarinpal.com/pg/services/WebGate/wsdl
 * For production: replace SANDBOX_URL with https://api.zarinpal.com
 *
 * In this implementation we simulate the redirect locally so the app works
 * without an actual Zarinpal account during development.
 */

import type { ZarinpalInitiateResponse, ZarinpalVerifyResponse } from '@/types';
import { generateAuthority } from '@/lib/utils';

const MERCHANT_ID = process.env.ZARINPAL_MERCHANT_ID ?? 'XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX';
const IS_SANDBOX  = process.env.ZARINPAL_SANDBOX !== 'false';
const APP_URL     = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

const SANDBOX_API  = 'https://sandbox.zarinpal.com/pg/v4/payment';
const SANDBOX_GATE = 'https://sandbox.zarinpal.com/pg/StartPay';
const PROD_API     = 'https://api.zarinpal.com/pg/v4/payment';
const PROD_GATE    = 'https://www.zarinpal.com/pg/StartPay';

const API_BASE  = IS_SANDBOX ? SANDBOX_API  : PROD_API;
const GATE_BASE = IS_SANDBOX ? SANDBOX_GATE : PROD_GATE;

// ─────────────────────────────────────────────────────────────

/**
 * Step 1: Request a payment authority from Zarinpal.
 * Falls back to local simulation when the external API is unreachable.
 */
export async function initiatePayment(
  amount: number,
  description: string,
  callbackUrl: string,
  locale: string = 'fa',
): Promise<ZarinpalInitiateResponse> {
  /* ── Try the real Zarinpal sandbox API first ── */
  try {
    const res = await fetch(`${API_BASE}/request.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        merchant_id:  MERCHANT_ID,
        amount,                     // Rials
        description,
        callback_url: callbackUrl,
        metadata: { mobile: '', email: '' },
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.data?.code === 100) {
        const authority = json.data.authority as string;
        return {
          authority,
          redirect_url: `${GATE_BASE}/${authority}`,
        };
      }
    }
  } catch {
    // Network error — fall through to simulation
  }

  /* ── Local simulation (no external dependency) ── */
  const authority = generateAuthority();
  const simulateUrl =
    `${APP_URL}/${locale}/payment/simulate` +
    `?authority=${authority}` +
    `&amount=${amount}` +
    `&callback=${encodeURIComponent(callbackUrl)}`;

  return { authority, redirect_url: simulateUrl };
}

// ─────────────────────────────────────────────────────────────

/**
 * Step 2: Verify the payment after the user returns from the gateway.
 * Falls back to local simulation if Zarinpal is unreachable.
 */
export async function verifyPayment(
  authority: string,
  amount: number,
): Promise<ZarinpalVerifyResponse> {
  /* ── Skip verification for locally-simulated authorities ── */
  if (authority.startsWith('A') && authority.length < 30) {
    // Local simulation: always treat as successful
    return { success: true, ref_id: 'SIM-' + Date.now() };
  }

  try {
    const res = await fetch(`${API_BASE}/verify.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ merchant_id: MERCHANT_ID, authority, amount }),
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.data?.code === 100 || json.data?.code === 101) {
        return { success: true, ref_id: String(json.data.ref_id) };
      }
      return { success: false, message: `Zarinpal error code: ${json.data?.code}` };
    }
    return { success: false, message: 'Gateway error' };
  } catch (err) {
    return { success: false, message: String(err) };
  }
}
