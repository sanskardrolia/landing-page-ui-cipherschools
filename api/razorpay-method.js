/* global process, Buffer */
/* GET /api/razorpay-method?id=pay_xxx (Vercel function)
   Razorpay's checkout window only hands the page a payment id, not how the
   learner paid. This looks the payment up with the secret key and returns just
   the method, masked: { type: 'upi' | 'card' | 'netbanking' | 'wallet', label }.
   The dashboard shows it so wallet cash-outs go back to the same UPI / card.
   Needs RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in the server environment. */

const labelFor = (p) => {
  if (p.method === 'upi') return { type: 'upi', label: p.vpa ? `UPI · ${p.vpa}` : 'UPI' };
  if (p.method === 'card') {
    const c = p.card || {};
    return { type: 'card', label: `${c.network ? `${c.network} card` : 'Card'}${c.last4 ? ` · •••• ${c.last4}` : ''}` };
  }
  if (p.method === 'netbanking') return { type: 'netbanking', label: `Net Banking${p.bank ? ` · ${p.bank}` : ''}` };
  if (p.method === 'wallet') return { type: 'wallet', label: `Wallet${p.wallet ? ` · ${p.wallet}` : ''}` };
  return { type: p.method || 'other', label: p.method ? p.method.toUpperCase() : 'Online payment' };
};

export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!/^pay_[A-Za-z0-9]{6,32}$/.test(id)) return Response.json({ ok: false, error: 'Bad payment id.' }, { status: 400 });
  const { RAZORPAY_KEY_ID: keyId, RAZORPAY_KEY_SECRET: secret } = process.env;
  if (!keyId || !secret) return Response.json({ ok: false, error: 'Payments are not set up.' }, { status: 503 });
  try {
    const res = await fetch(`https://api.razorpay.com/v1/payments/${id}`, {
      headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString('base64')}` }
    });
    if (!res.ok) return Response.json({ ok: false, error: 'Payment not found.' }, { status: 404 });
    return Response.json({ ok: true, method: labelFor(await res.json()) });
  } catch {
    return Response.json({ ok: false, error: 'Could not reach Razorpay.' }, { status: 502 });
  }
}
