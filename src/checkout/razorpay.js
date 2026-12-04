/* ══════════════════════════════════════════════════════════════
   Payment hand-off to Razorpay (their hosted checkout collects
   UPI / card / net banking, so we never build that UI).

   Live: set VITE_RAZORPAY_KEY and create the order on the backend
   (pass its id as orderId). Without a key this runs a demo that
   resolves after a short pause, and nothing is charged.
   ══════════════════════════════════════════════════════════════ */

const KEY = import.meta.env.VITE_RAZORPAY_KEY;
const SDK = 'https://checkout.razorpay.com/v1/checkout.js';

const loadSdk = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const s = document.createElement('script');
  s.src = SDK;
  s.onload = resolve;
  s.onerror = () => reject(new Error('Could not load Razorpay'));
  document.body.appendChild(s);
});

export const isDemoPayment = !KEY;

/* amount in rupees → resolves { paymentId } or rejects (closed / failed) */
export const payWithRazorpay = async ({ amount, description, prefill, notes, orderId }) => {
  if (!KEY) {
    await new Promise((r) => setTimeout(r, 1600));
    return { paymentId: `DEMO${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}` };
  }
  await loadSdk();
  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: KEY,
      amount: Math.round(amount * 100), // paise
      currency: 'INR',
      name: 'CipherSchools',
      description,
      image: '/cipherschools-logo.png',
      order_id: orderId,
      prefill,
      notes,
      theme: { color: '#F3912E' },
      handler: (res) => resolve({ paymentId: res.razorpay_payment_id }),
      modal: { ondismiss: () => reject(new Error('dismissed')) }
    });
    rzp.on('payment.failed', (res) => reject(new Error(res.error?.description || 'Payment failed')));
    rzp.open();
  });
};
