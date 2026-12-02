import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { PRODUCTS } from './src/data/products';
import {
  buildUpiIntentUri,
  calculateAuthoritativeOrder,
  validateDeliveryAddress,
  type AuthoritativeOrderSummary,
  type DeliveryAddress,
  type OrderReceipt,
} from './src/utils/checkoutValidation';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface PendingOrderRecord {
  orderId: string;
  razorpayOrderId: string;
  mode: 'live' | 'preview';
  previewToken?: string;
  address: DeliveryAddress;
  summary: AuthoritativeOrderSummary;
  createdAtIso: string;
  verified: boolean;
}

const pendingOrders = new Map<string, PendingOrderRecord>();
const MAX_STORED_ORDERS = 500;

function generateOrderId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SM-${datePart}-${randomPart}`;
}

function pruneOldOrders(): void {
  if (pendingOrders.size <= MAX_STORED_ORDERS) return;
  const oldestKey = pendingOrders.keys().next().value;
  if (oldestKey) {
    pendingOrders.delete(oldestKey);
  }
}

function timingSafeHexEquals(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getPaymentEnv() {
  const razorpayKeyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const razorpayKeySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  const merchantUpiId = (process.env.MERCHANT_UPI_ID || '').trim();
  return {
    razorpayKeyId,
    razorpayKeySecret,
    razorpayEnabled: Boolean(razorpayKeyId && razorpayKeySecret),
    merchantUpiId,
  };
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public payment gateway capabilities (never exposes secret keys)
  app.get('/api/payments/config', (_req, res) => {
    const env = getPaymentEnv();
    res.json({
      merchantName: 'Sai Mehr',
      razorpayEnabled: env.razorpayEnabled,
      razorpayKeyId: env.razorpayEnabled ? env.razorpayKeyId : null,
      merchantUpiId: env.merchantUpiId || null,
    });
  });

  // Step 1: Create authoritative Razorpay order on the server
  app.post('/api/payments/create-order', async (req, res) => {
    try {
      const body = req.body as {
        items?: Array<{ productId: string; qty: number }>;
        address?: Partial<DeliveryAddress>;
      };

      const addrValidation = validateDeliveryAddress(body?.address);
      if (!addrValidation.valid) {
        return res.status(400).json({
          ok: false,
          error: 'Please check your delivery address details.',
          fieldErrors: addrValidation.errors,
        });
      }

      const calc = calculateAuthoritativeOrder(body?.items ?? [], PRODUCTS);
      if (!calc.ok) {
        return res.status(400).json({ ok: false, error: calc.error });
      }

      const orderId = generateOrderId();
      const createdAtIso = new Date().toISOString();
      const env = getPaymentEnv();

      if (env.razorpayEnabled) {
        const authHeader = Buffer.from(
          `${env.razorpayKeyId}:${env.razorpayKeySecret}`
        ).toString('base64');

        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: calc.summary.totalInr * 100,
            currency: 'INR',
            receipt: orderId,
            notes: {
              customer_name: addrValidation.sanitized.fullName,
              customer_city: addrValidation.sanitized.city,
              customer_pincode: addrValidation.sanitized.pincode,
            },
          }),
        });

        if (!rzpRes.ok) {
          return res.status(502).json({
            ok: false,
            error:
              'Unable to reach Razorpay payment gateway right now. Please try UPI or copy your order summary.',
          });
        }

        const rzpOrder = (await rzpRes.json()) as { id?: string; amount?: number };
        if (!rzpOrder?.id) {
          return res.status(502).json({
            ok: false,
            error: 'Unexpected response from payment gateway.',
          });
        }

        pruneOldOrders();
        pendingOrders.set(orderId, {
          orderId,
          razorpayOrderId: rzpOrder.id,
          mode: 'live',
          address: addrValidation.sanitized,
          summary: calc.summary,
          createdAtIso,
          verified: false,
        });

        return res.json({
          ok: true,
          mode: 'live',
          orderId,
          razorpayOrderId: rzpOrder.id,
          razorpayKeyId: env.razorpayKeyId,
          amountPaise: calc.summary.totalInr * 100,
          currency: 'INR',
          summary: calc.summary,
        });
      }

      // Preview checkout mode when live Razorpay keys are not yet configured in environment secrets
      const razorpayOrderId = `order_preview_${crypto.randomBytes(6).toString('hex')}`;
      const previewToken = crypto.randomBytes(16).toString('hex');

      pruneOldOrders();
      pendingOrders.set(orderId, {
        orderId,
        razorpayOrderId,
        mode: 'preview',
        previewToken,
        address: addrValidation.sanitized,
        summary: calc.summary,
        createdAtIso,
        verified: false,
      });

      return res.json({
        ok: true,
        mode: 'preview',
        orderId,
        razorpayOrderId,
        previewToken,
        amountPaise: calc.summary.totalInr * 100,
        currency: 'INR',
        summary: calc.summary,
      });
    } catch {
      return res.status(500).json({
        ok: false,
        error: 'Could not initialize checkout order. Please try again.',
      });
    }
  });

  // Step 2: Verify Razorpay HMAC-SHA256 signature on the server
  app.post('/api/payments/verify', (req, res) => {
    const body = req.body as {
      orderId?: string;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      previewToken?: string;
    };

    const orderId = typeof body?.orderId === 'string' ? body.orderId.trim() : '';
    const record = pendingOrders.get(orderId);
    if (!record) {
      return res.status(404).json({
        ok: false,
        error: 'Order session not found or expired. Please restart checkout.',
      });
    }

    if (record.mode === 'live') {
      const env = getPaymentEnv();
      const paymentId =
        typeof body?.razorpayPaymentId === 'string'
          ? body.razorpayPaymentId.trim()
          : '';
      const signature =
        typeof body?.razorpaySignature === 'string'
          ? body.razorpaySignature.trim()
          : '';

      if (!paymentId || !signature || !env.razorpayKeySecret) {
        return res.status(400).json({
          ok: false,
          error: 'Missing payment verification credentials.',
        });
      }

      const expectedSignature = crypto
        .createHmac('sha256', env.razorpayKeySecret)
        .update(`${record.razorpayOrderId}|${paymentId}`)
        .digest('hex');

      if (!timingSafeHexEquals(expectedSignature, signature)) {
        return res.status(400).json({
          ok: false,
          error: 'Payment signature verification failed.',
        });
      }

      record.verified = true;
      const receipt: OrderReceipt = {
        orderId: record.orderId,
        createdAtIso: record.createdAtIso,
        paymentMethod: 'razorpay',
        paymentStatus: 'paid',
        paymentReference: paymentId,
        address: record.address,
        summary: record.summary,
      };
      return res.json({ ok: true, receipt });
    }

    // Preview mode verification with constant-time token comparison
    const token =
      typeof body?.previewToken === 'string' ? body.previewToken.trim() : '';
    if (!record.previewToken || !timingSafeHexEquals(record.previewToken, token)) {
      return res.status(400).json({
        ok: false,
        error: 'Invalid checkout verification token.',
      });
    }

    record.verified = true;
    const receipt: OrderReceipt = {
      orderId: record.orderId,
      createdAtIso: record.createdAtIso,
      paymentMethod: 'razorpay',
      paymentStatus: 'preview_confirmed',
      paymentReference: `RZP-PREVIEW-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      address: record.address,
      summary: record.summary,
    };
    return res.json({ ok: true, receipt });
  });

  // Direct UPI confirmation route (computes authoritative total server-side)
  app.post('/api/payments/upi-confirm', (req, res) => {
    const body = req.body as {
      items?: Array<{ productId: string; qty: number }>;
      address?: Partial<DeliveryAddress>;
      utrReference?: string;
    };

    const addrValidation = validateDeliveryAddress(body?.address);
    if (!addrValidation.valid) {
      return res.status(400).json({
        ok: false,
        error: 'Please complete your delivery address first.',
        fieldErrors: addrValidation.errors,
      });
    }

    const calc = calculateAuthoritativeOrder(body?.items ?? [], PRODUCTS);
    if (!calc.ok) {
      return res.status(400).json({ ok: false, error: calc.error });
    }

    const rawUtr =
      typeof body?.utrReference === 'string' ? body.utrReference.trim() : '';
    if (rawUtr.length > 0 && !/^[A-Za-z0-9_-]{6,30}$/.test(rawUtr)) {
      return res.status(400).json({
        ok: false,
        error: 'Enter a valid 12-digit UPI UTR / reference number (or leave blank to confirm with boutique).',
      });
    }

    const orderId = generateOrderId();
    const createdAtIso = new Date().toISOString();
    const env = getPaymentEnv();

    const upiUri = env.merchantUpiId
      ? buildUpiIntentUri({
          upiId: env.merchantUpiId,
          payeeName: 'Sai Mehr',
          amountInr: calc.summary.totalInr,
          orderRef: orderId,
        })
      : null;

    const receipt: OrderReceipt = {
      orderId,
      createdAtIso,
      paymentMethod: 'upi',
      paymentStatus: rawUtr ? 'pending_verification' : 'preview_confirmed',
      paymentReference: rawUtr || `UPI-REQ-${orderId.slice(-6)}`,
      address: addrValidation.sanitized,
      summary: calc.summary,
    };

    return res.json({ ok: true, receipt, upiUri });
  });

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Serve a WebSocket-free Vite client shim so dev CSS/React modules work
    // cleanly behind HTTPS reverse proxies without opening unreachable HMR ports.
    const viteClientShim = `
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  }
  style.textContent = content;
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay extends HTMLElement {}
`;

    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(viteClientShim);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Sai Mehr server listening on http://0.0.0.0:${port}`);
  });
}

createApp();
