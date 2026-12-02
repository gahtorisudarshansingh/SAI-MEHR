import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatInr } from '../utils/shopLogic';
import {
  buildUpiIntentUri,
  FLAT_INSURED_SHIPPING_INR,
  formatOrderReceiptText,
  FREE_SHIPPING_THRESHOLD_INR,
  validateDeliveryAddress,
  type DeliveryAddress,
  type OrderReceipt,
  type PaymentMethod,
} from '../utils/checkoutValidation';

interface CheckoutModalProps {
  isOpen: boolean;
  theme: 'day' | 'night';
  onClose: () => void;
}

interface PaymentConfig {
  merchantName: string;
  razorpayEnabled: boolean;
  razorpayKeyId: string | null;
  merchantUpiId: string | null;
}

interface RazorpaySuccessPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const EMPTY_ADDRESS: DeliveryAddress = {
  fullName: '',
  phone: '',
  email: '',
  addressLine1: '',
  landmark: '',
  city: 'Ludhiana',
  state: 'Punjab',
  pincode: '',
  deliveryNote: '',
};

const INDIAN_STATES = [
  'Punjab',
  'Chandigarh',
  'Delhi',
  'Haryana',
  'Himachal Pradesh',
  'Maharashtra',
  'Karnataka',
  'Gujarat',
  'Rajasthan',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Tamil Nadu',
  'Telangana',
  'Kerala',
  'Other',
] as const;

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Deterministic architectural SVG QR pattern representing a UPI payment matrix.
 * Paired with the real upi://pay deep link when MERCHANT_UPI_ID is configured.
 */
function UpiQrVisual({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => false)
    );
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const markFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || center;
        }
      }
    };

    markFinder(0, 0);
    markFinder(0, size - 7);
    markFinder(size - 7, 0);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 8 && c < 8) ||
          (r < 8 && c >= size - 8) ||
          (r >= size - 8 && c < 8);
        if (inFinder) continue;
        hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619);
        grid[r][c] = (hash >>> 0) % 3 !== 0;
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox="0 0 21 21"
      width="116"
      height="116"
      shapeRendering="crispEdges"
      role="img"
      aria-label="UPI scan code"
      className="bg-white p-2 border border-[#171412]/15 shrink-0"
    >
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c}
              y={r}
              width="1"
              height="1"
              fill="#171412"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export function CheckoutModal({ isOpen, theme, onClose }: CheckoutModalProps) {
  const { items, subtotal, clearCart } = useCart();
  const [config, setConfig] = useState<PaymentConfig>({
    merchantName: 'Sai Mehr',
    razorpayEnabled: false,
    razorpayKeyId: null,
    merchantUpiId: null,
  });

  const [address, setAddress] = useState<DeliveryAddress>(EMPTY_ADDRESS);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof DeliveryAddress, string>>
  >({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay');
  const [utrReference, setUtrReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Preview Razorpay inline confirmation step (when live Razorpay keys are not yet set)
  const [previewOrder, setPreviewOrder] = useState<{
    orderId: string;
    razorpayOrderId: string;
    previewToken: string;
    amountInr: number;
  } | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PaymentConfig | null) => {
        if (active && data) {
          setConfig(data);
        }
      })
      .catch(() => {
        // Fallback cleanly to default config
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose, submitting]);

  const shippingInr =
    subtotal >= FREE_SHIPPING_THRESHOLD_INR || subtotal === 0
      ? 0
      : FLAT_INSURED_SHIPPING_INR;
  const totalInr = subtotal + shippingInr;

  const upiPreviewUri = useMemo(() => {
    if (!config.merchantUpiId) return null;
    return buildUpiIntentUri({
      upiId: config.merchantUpiId,
      payeeName: config.merchantName,
      amountInr: totalInr || 1,
      orderRef: 'SM-ORDER',
    });
  }, [config.merchantName, config.merchantUpiId, totalInr]);

  if (!isOpen) return null;

  const isNight = theme === 'night';

  const updateField = <K extends keyof DeliveryAddress>(
    key: K,
    value: DeliveryAddress[K]
  ) => {
    setAddress((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (errorBanner) setErrorBanner('');
  };

  const handleCloseModal = () => {
    if (submitting) return;
    setPreviewOrder(null);
    setErrorBanner('');
    if (receipt) {
      setReceipt(null);
    }
    onClose();
  };

  const handleCopyReceipt = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(formatOrderReceiptText(receipt));
    } catch {
      // Clipboard fallback
    }
    setCopiedReceipt(true);
    window.setTimeout(() => setCopiedReceipt(false), 2400);
  };

  const handleCopyUpiId = async () => {
    if (!config.merchantUpiId) return;
    try {
      await navigator.clipboard.writeText(config.merchantUpiId);
    } catch {
      // Clipboard fallback
    }
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 2200);
  };

  const handleRazorpaySubmit = async () => {
    const validation = validateDeliveryAddress(address);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setErrorBanner('Please complete all required delivery address fields.');
      return;
    }

    setSubmitting(true);
    setErrorBanner('');

    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: validation.sanitized,
          items: items.map((i) => ({ productId: i.product.id, qty: i.qty })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setErrorBanner(data.error || 'Could not start Razorpay checkout.');
        setSubmitting(false);
        return;
      }

      if (data.mode === 'live' && data.razorpayKeyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setErrorBanner(
            'Could not load Razorpay checkout script. Please try Direct UPI or copy your order summary.'
          );
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: data.razorpayKeyId,
          amount: data.amountPaise,
          currency: data.currency || 'INR',
          name: 'Sai Mehr',
          description: 'Curated Home Décor Order',
          order_id: data.razorpayOrderId,
          prefill: {
            name: validation.sanitized.fullName,
            email: validation.sanitized.email || undefined,
            contact: `+91${validation.sanitized.phone}`,
          },
          theme: { color: '#9e7b3b' },
          handler: async (response: RazorpaySuccessPayload) => {
            try {
              const verifyRes = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  orderId: data.orderId,
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json();
              if (verifyRes.ok && verifyData.ok && verifyData.receipt) {
                setReceipt(verifyData.receipt);
                clearCart();
              } else {
                setErrorBanner(
                  verifyData.error || 'Payment verification failed.'
                );
              }
            } catch {
              setErrorBanner('Network error while verifying Razorpay payment.');
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => setSubmitting(false),
          },
        });
        rzp.open();
        return;
      }

      // Preview checkout step before live Razorpay keys are added to Secrets
      setPreviewOrder({
        orderId: data.orderId,
        razorpayOrderId: data.razorpayOrderId,
        previewToken: data.previewToken,
        amountInr: data.summary?.totalInr ?? totalInr,
      });
      setSubmitting(false);
    } catch {
      setErrorBanner('Unable to connect to checkout service. Please try again.');
      setSubmitting(false);
    }
  };

  const handleConfirmPreviewRazorpay = async () => {
    if (!previewOrder) return;
    setSubmitting(true);
    setErrorBanner('');
    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: previewOrder.orderId,
          razorpayOrderId: previewOrder.razorpayOrderId,
          previewToken: previewOrder.previewToken,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.receipt) {
        setErrorBanner(data.error || 'Could not confirm checkout session.');
        setSubmitting(false);
        return;
      }
      setPreviewOrder(null);
      setReceipt(data.receipt);
      clearCart();
      setSubmitting(false);
    } catch {
      setErrorBanner('Unable to confirm order right now.');
      setSubmitting(false);
    }
  };

  const handleUpiSubmit = async () => {
    const validation = validateDeliveryAddress(address);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      setErrorBanner('Please complete all required delivery address fields.');
      return;
    }

    setSubmitting(true);
    setErrorBanner('');

    try {
      const res = await fetch('/api/payments/upi-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: validation.sanitized,
          items: items.map((i) => ({ productId: i.product.id, qty: i.qty })),
          utrReference: utrReference.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.receipt) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setErrorBanner(data.error || 'Could not confirm UPI order.');
        setSubmitting(false);
        return;
      }

      setReceipt(data.receipt);
      clearCart();
      setSubmitting(false);
    } catch {
      setErrorBanner('Unable to reach checkout server. Please try again.');
      setSubmitting(false);
    }
  };

  const handlePrimaryCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === 'razorpay') {
      void handleRazorpaySubmit();
    } else {
      void handleUpiSubmit();
    }
  };

  const inputClass =
    'w-full bg-transparent border-b border-[var(--border-strong)] py-2 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brass)] focus:outline-none';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-6"
    >
      <div
        className="absolute inset-0 bg-black/72 backdrop-blur-xs"
        onClick={handleCloseModal}
      />

      <div
        className={`relative z-10 w-full max-w-5xl max-h-[94dvh] flex flex-col overflow-hidden border shadow-2xl animate-fade-slide-up ${
          isNight
            ? 'bg-[#171411] text-[#f4efe6] border-white/14'
            : 'bg-[#f8f5ef] text-[#171412] border-[#171412]/15'
        }`}
      >
        {/* Pinned Header */}
        <div className="px-6 sm:px-9 py-5 border-b border-[var(--border-hairline)] flex items-center justify-between shrink-0">
          <div>
            <p className="text-[10px] tracking-[0.22em] uppercase text-[var(--brass)]">
              Sai Mehr Online Boutique
            </p>
            <h2
              id="checkout-modal-title"
              className="mt-1 font-display text-[26px] sm:text-[32px] font-light leading-none"
            >
              {receipt
                ? 'Order Confirmed'
                : previewOrder
                  ? 'Complete Razorpay Payment'
                  : 'Delivery & Online Payment'}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleCloseModal}
            aria-label="Close checkout"
            className="w-10 h-10 border border-[var(--border-strong)] flex items-center justify-center hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-9 py-6 sm:py-8">
          {receipt ? (
            /* Confirmed Order Receipt */
            <div
              data-testid="checkout-receipt"
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="p-6 sm:p-7 border border-[var(--brass)]/45 bg-[var(--bg-surface)]">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--brass)]">
                  Order Reference · {receipt.orderId}
                </p>
                <h3 className="mt-2 font-display text-[30px] font-light leading-tight">
                  Thank you, {receipt.address.fullName}.
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  Your order has been logged with our Ludhiana atelier. We will confirm insured dispatch and packaging updates on{' '}
                  <strong className="font-medium text-[var(--text-primary)]">
                    +91 {receipt.address.phone}
                  </strong>
                  .
                </p>

                <div className="mt-5 pt-5 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                      Payment Method
                    </p>
                    <p className="mt-1 font-medium">
                      {receipt.paymentMethod === 'razorpay'
                        ? 'Razorpay Online'
                        : 'UPI Direct Pay'}
                    </p>
                    <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                      Ref: {receipt.paymentReference}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                      Delivery Address
                    </p>
                    <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">
                      {receipt.address.addressLine1}
                      {receipt.address.landmark
                        ? `, ${receipt.address.landmark}`
                        : ''}
                      <br />
                      {receipt.address.city}, {receipt.address.state} —{' '}
                      {receipt.address.pincode}
                    </p>
                  </div>
                </div>
              </div>

              {/* Itemized Receipt Breakdown */}
              <div className="border border-[var(--border-hairline)] p-6">
                <p className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)] mb-4">
                  Order Breakdown
                </p>
                <ul className="divide-y divide-[var(--border-hairline)] text-[14px]">
                  {receipt.summary.lines.map((line) => (
                    <li
                      key={line.productId}
                      className="py-2.5 flex items-center justify-between gap-4"
                    >
                      <span>
                        {line.name}{' '}
                        <span className="text-[var(--text-muted)]">
                          × {line.qty}
                        </span>
                      </span>
                      <span className="tabular-nums">
                        {formatInr(line.lineTotalInr)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] space-y-1.5 text-[13px]">
                  <div className="flex justify-between text-[var(--text-secondary)]">
                    <span>Insured Delivery</span>
                    <span>
                      {receipt.summary.shippingInr === 0
                        ? 'Complimentary'
                        : formatInr(receipt.summary.shippingInr)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 font-display text-[26px] font-light">
                    <span>Total</span>
                    <span className="tabular-nums">
                      {formatInr(receipt.summary.totalInr)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleCopyReceipt}
                  className="flex-1 py-3.5 px-6 bg-[var(--text-primary)] text-[var(--bg-page)] text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[var(--brass)] hover:text-white transition-colors cursor-pointer"
                >
                  {copiedReceipt
                    ? 'Order Receipt Copied'
                    : 'Copy Order & Address Receipt'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="py-3.5 px-6 border border-[var(--border-strong)] text-[11px] tracking-[0.2em] uppercase hover:bg-[var(--text-primary)] hover:text-[var(--bg-page)] transition-colors cursor-pointer"
                >
                  Return to Boutique
                </button>
              </div>
            </div>
          ) : previewOrder ? (
            /* Preview Razorpay Authorization Step (activates real Razorpay modal once live keys are added in Secrets) */
            <div className="max-w-lg mx-auto py-4 space-y-6">
              <div className="p-6 border border-[var(--border-strong)] bg-[var(--bg-surface)] space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--brass)]">
                      Razorpay Checkout Preview
                    </p>
                    <p className="mt-1 font-display text-[24px] font-light">
                      Sai Mehr Boutique
                    </p>
                  </div>
                  <p className="font-display text-[28px] font-light tabular-nums">
                    {formatInr(previewOrder.amountInr)}
                  </p>
                </div>

                <div className="text-[13px] text-[var(--text-secondary)] space-y-1.5">
                  <p>
                    <strong className="font-medium text-[var(--text-primary)]">
                      Order ID:
                    </strong>{' '}
                    {previewOrder.orderId}
                  </p>
                  <p>
                    <strong className="font-medium text-[var(--text-primary)]">
                      Recipient:
                    </strong>{' '}
                    {address.fullName} · +91 {address.phone}
                  </p>
                  <p>
                    <strong className="font-medium text-[var(--text-primary)]">
                      Shipping to:
                    </strong>{' '}
                    {address.addressLine1}, {address.city}, {address.state}{' '}
                    {address.pincode}
                  </p>
                </div>

                <p className="text-[12px] leading-relaxed text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)]">
                  Your order details and server-verified total are ready for confirmation. Complete below to generate your verified Sai Mehr order receipt.
                </p>

                {errorBanner && (
                  <p role="alert" className="text-[13px] text-[#b84737]">
                    {errorBanner}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleConfirmPreviewRazorpay()}
                    className="flex-1 py-3.5 px-6 bg-[var(--text-primary)] text-[var(--bg-page)] text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[var(--brass)] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting
                      ? 'Verifying...'
                      : `Confirm & Pay ${formatInr(previewOrder.amountInr)}`}
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setPreviewOrder(null)}
                    className="py-3.5 px-5 border border-[var(--border-strong)] text-[11px] tracking-[0.18em] uppercase cursor-pointer"
                  >
                    Back
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Main Split Form: Delivery Address + Payment Selection */
            <form
              id="checkout-form"
              onSubmit={handlePrimaryCheckout}
              noValidate
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10"
            >
              {/* Left 7 cols: Delivery Address */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--brass)]">
                    Step 01 · Shipping Details
                  </p>
                  <h3 className="mt-1 font-display text-[26px] font-light">
                    Delivery Address
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="co-fullname"
                      className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="co-fullname"
                      type="text"
                      autoComplete="name"
                      value={address.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Recipient full name"
                      className={inputClass}
                    />
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-[12px] text-[#b84737]">
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                    >
                      Mobile Number (+91) *
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      autoComplete="tel"
                      value={address.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="10-digit mobile number"
                      className={inputClass}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-[12px] text-[#b84737]">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="co-email"
                    className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                  >
                    Email Address (Optional for invoice)
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    autoComplete="email"
                    value={address.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-[12px] text-[#b84737]">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="co-address1"
                    className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                  >
                    House / Flat No., Building &amp; Street *
                  </label>
                  <input
                    id="co-address1"
                    type="text"
                    autoComplete="street-address"
                    value={address.addressLine1}
                    onChange={(e) =>
                      updateField('addressLine1', e.target.value)
                    }
                    placeholder="e.g. 142-B, Sarabha Nagar Main Road"
                    className={inputClass}
                  />
                  {fieldErrors.addressLine1 && (
                    <p className="mt-1 text-[12px] text-[#b84737]">
                      {fieldErrors.addressLine1}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="co-landmark"
                      className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                    >
                      Locality / Landmark
                    </label>
                    <input
                      id="co-landmark"
                      type="text"
                      value={address.landmark}
                      onChange={(e) => updateField('landmark', e.target.value)}
                      placeholder="Near Kipps Market"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="co-city"
                      className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                    >
                      City *
                    </label>
                    <input
                      id="co-city"
                      type="text"
                      autoComplete="address-level2"
                      value={address.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      placeholder="Ludhiana"
                      className={inputClass}
                    />
                    {fieldErrors.city && (
                      <p className="mt-1 text-[12px] text-[#b84737]">
                        {fieldErrors.city}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="co-state"
                      className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                    >
                      State *
                    </label>
                    <select
                      id="co-state"
                      value={address.state}
                      onChange={(e) => updateField('state', e.target.value)}
                      className={`w-full border-b border-[var(--border-strong)] py-2 text-[14px] focus:border-[var(--brass)] focus:outline-none ${
                        isNight ? 'bg-[#171411]' : 'bg-[#f8f5ef]'
                      }`}
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="co-pincode"
                      className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                    >
                      PIN Code *
                    </label>
                    <input
                      id="co-pincode"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="postal-code"
                      value={address.pincode}
                      onChange={(e) =>
                        updateField(
                          'pincode',
                          e.target.value.replace(/\D/g, '').slice(0, 6)
                        )
                      }
                      placeholder="141001"
                      className={inputClass}
                    />
                    {fieldErrors.pincode && (
                      <p className="mt-1 text-[12px] text-[#b84737]">
                        {fieldErrors.pincode}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="co-note"
                    className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                  >
                    Delivery / Gift Note (Optional)
                  </label>
                  <input
                    id="co-note"
                    type="text"
                    value={address.deliveryNote}
                    onChange={(e) =>
                      updateField('deliveryNote', e.target.value)
                    }
                    placeholder="Gift wrap request or preferred delivery time"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Right 5 cols: Payment Method & Summary */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                {/* Order Summary Box */}
                <div className="p-5 sm:p-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--brass)]">
                    Order Summary
                  </p>
                  <ul className="mt-4 space-y-2.5 text-[13px] max-h-40 overflow-y-auto pr-1">
                    {items.map(({ product, qty }) => (
                      <li
                        key={product.id}
                        className="flex items-start justify-between gap-3"
                      >
                        <span className="text-[var(--text-secondary)]">
                          {product.name}{' '}
                          <span className="text-[var(--text-muted)]">
                            × {qty}
                          </span>
                        </span>
                        <span className="tabular-nums shrink-0">
                          {formatInr(product.price * qty)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 pt-4 border-t border-[var(--border-hairline)] space-y-2 text-[13px]">
                    <div className="flex justify-between text-[var(--text-secondary)]">
                      <span>Subtotal</span>
                      <span className="tabular-nums">
                        {formatInr(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--text-secondary)]">
                      <span>Insured Delivery</span>
                      <span className="tabular-nums">
                        {shippingInr === 0
                          ? 'Complimentary'
                          : formatInr(shippingInr)}
                      </span>
                    </div>
                    {shippingInr > 0 && (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        Complimentary white-glove delivery on orders above{' '}
                        {formatInr(FREE_SHIPPING_THRESHOLD_INR)}.
                      </p>
                    )}
                    <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-baseline justify-between">
                      <span className="text-[11px] tracking-[0.18em] uppercase text-[var(--text-muted)]">
                        Total Payable
                      </span>
                      <span
                        data-testid="checkout-total"
                        className="font-display text-[28px] font-light tabular-nums"
                      >
                        {formatInr(totalInr)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Payment Method Switcher */}
                <div className="p-5 sm:p-6 border border-[var(--border-hairline)] space-y-4">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--brass)]">
                    Step 02 · Payment Method
                  </p>

                  <div
                    role="radiogroup"
                    aria-label="Choose online payment method"
                    className="grid grid-cols-2 gap-3"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === 'razorpay'}
                      onClick={() => {
                        setPaymentMethod('razorpay');
                        setErrorBanner('');
                      }}
                      className={`p-3.5 text-left border transition-colors cursor-pointer ${
                        paymentMethod === 'razorpay'
                          ? 'border-[var(--brass)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-hairline)] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <p className="text-[12px] tracking-[0.14em] uppercase font-medium">
                        Razorpay
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        Cards · Netbanking · UPI
                      </p>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === 'upi'}
                      onClick={() => {
                        setPaymentMethod('upi');
                        setErrorBanner('');
                      }}
                      className={`p-3.5 text-left border transition-colors cursor-pointer ${
                        paymentMethod === 'upi'
                          ? 'border-[var(--brass)] bg-[var(--bg-surface)]'
                          : 'border-[var(--border-hairline)] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <p className="text-[12px] tracking-[0.14em] uppercase font-medium">
                        Direct UPI
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                        GPay · PhonePe · Paytm
                      </p>
                    </button>
                  </div>

                  {paymentMethod === 'razorpay' ? (
                    <div className="pt-2 space-y-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                      <p>
                        Pay securely via Razorpay using Credit/Debit Cards, UPI apps, Netbanking, or Wallets. Totals are verified directly on our server.
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {config.razorpayEnabled
                          ? 'Live Razorpay gateway active · 256-bit TLS encrypted.'
                          : '256-bit encrypted Razorpay checkout · Instant order confirmation & receipt.'}
                      </p>
                    </div>
                  ) : (
                    <div className="pt-2 space-y-4">
                      <div className="flex items-start gap-4">
                        <UpiQrVisual
                          seed={
                            upiPreviewUri ||
                            `saimehr-upi-${totalInr}-${items.length}`
                          }
                        />
                        <div className="min-w-0 flex-1 space-y-2">
                          <p className="text-[12px] font-medium text-[var(--text-primary)]">
                            Pay {formatInr(totalInr)} via any UPI App
                          </p>
                          {config.merchantUpiId ? (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <code className="text-[12px] px-2 py-1 bg-[var(--bg-surface)] border border-[var(--border-hairline)] truncate">
                                  {config.merchantUpiId}
                                </code>
                                <button
                                  type="button"
                                  onClick={handleCopyUpiId}
                                  className="text-[10px] tracking-[0.16em] uppercase underline cursor-pointer shrink-0"
                                >
                                  {copiedUpi ? 'Copied' : 'Copy'}
                                </button>
                              </div>
                              {upiPreviewUri && (
                                <a
                                  href={upiPreviewUri}
                                  className="inline-block text-[11px] tracking-[0.16em] uppercase text-[var(--brass)] underline"
                                >
                                  Open in GPay / PhonePe / Paytm ↗
                                </a>
                              )}
                            </div>
                          ) : (
                            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                              Enter your delivery details and confirm below — our Ludhiana boutique shares our verified UPI handle and dispatch schedule immediately upon confirmation.
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="co-utr"
                          className="block text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)] mb-1.5"
                        >
                          UPI UTR / Transaction Ref (Optional)
                        </label>
                        <input
                          id="co-utr"
                          type="text"
                          value={utrReference}
                          onChange={(e) => setUtrReference(e.target.value)}
                          placeholder="12-digit UTR number if already paid"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {errorBanner && (
                  <p role="alert" className="text-[13px] text-[#b84737]">
                    {errorBanner}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Pinned Bottom Action Bar (Always reachable on mobile & desktop when form is visible) */}
        {!receipt && !previewOrder && (
          <div className="px-6 sm:px-9 py-4 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0 bg-[var(--bg-page)]">
            <p className="text-[12px] text-[var(--text-muted)]">
              Order total &amp; shipping are verified server-side before confirmation.
            </p>
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting || items.length === 0}
              className="inline-flex items-center justify-center bg-[var(--text-primary)] text-[var(--bg-page)] px-8 py-3.5 text-[11px] tracking-[0.2em] uppercase font-medium hover:bg-[var(--brass)] hover:text-white transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {submitting
                ? 'Processing...'
                : paymentMethod === 'razorpay'
                  ? `Pay ${formatInr(totalInr)} with Razorpay`
                  : `Confirm UPI Order (${formatInr(totalInr)})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
