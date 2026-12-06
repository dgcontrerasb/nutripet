import type { IncomingMessage, ServerResponse } from 'http';
import { createHash, timingSafeEqual } from 'crypto';
import { initializeFirebaseAdmin } from '../../server/firebaseAdmin.ts';
import {
  activateVerifiedPayment,
  PaymentAlreadyProcessedError
} from '../../server/subscriptionPayments.ts';
import { getWompiApiBaseUrl } from '../../server/paymentProviders.ts';
import { enforceRateLimit } from '../../server/rateLimit.ts';

type ApiRequest = IncomingMessage & {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: any;
  socket?: { remoteAddress?: string };
};

type ApiResponse = ServerResponse & {
  status: (code: number) => {
    json: (data: any) => void;
    end: () => void;
  };
};

function getNestedValue(obj: Record<string, any>, dottedPath: string): unknown {
  return dottedPath.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function safeHexEqual(a: string, b: string): boolean {
  if (!/^[a-f0-9]{64}$/i.test(a) || !/^[a-f0-9]{64}$/i.test(b)) {
    return false;
  }
  const bufA = Buffer.from(a.toLowerCase(), 'hex');
  const bufB = Buffer.from(b.toLowerCase(), 'hex');
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

function verifyWompiChecksum(
  payload: any,
  headerChecksum: string | undefined,
  eventsSecret: string
): boolean {
  const properties = payload?.signature?.properties;
  const bodyChecksum = typeof payload?.signature?.checksum === 'string'
    ? payload.signature.checksum.trim()
    : '';
  const timestamp = payload?.timestamp;

  if (!Array.isArray(properties) || properties.length === 0 || !bodyChecksum || timestamp == null) {
    return false;
  }
  if (!payload?.data || typeof payload.data !== 'object') {
    return false;
  }

  let concatenated = '';
  for (const prop of properties) {
    if (typeof prop !== 'string' || !prop) return false;
    const value = getNestedValue(payload.data, prop);
    if (value === undefined || value === null) return false;
    concatenated += String(value);
  }
  concatenated += `${timestamp}${eventsSecret}`;

  const expected = createHash('sha256').update(concatenated).digest('hex');
  if (!safeHexEqual(expected, bodyChecksum)) {
    return false;
  }
  if (headerChecksum && !safeHexEqual(expected, headerChecksum.trim())) {
    return false;
  }
  return true;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Solo se acepta POST.' });
  }

  const eventsSecret = process.env.WOMPI_EVENTS_SECRET?.trim();
  if (!eventsSecret) {
    return res.status(503).json({ error: 'Webhook de Wompi no configurado.' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp = typeof forwarded === 'string'
    ? forwarded.split(',')[0].trim()
    : req.socket?.remoteAddress || 'unknown';
  const rateLimit = enforceRateLimit(`wompi-webhook:${clientIp}`, 60, 60_000);
  if (!rateLimit.allowed) {
    return res.status(429).json({ error: 'Demasiadas solicitudes.' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : null;
  if (!body) {
    return res.status(400).json({ error: 'Payload inválido.' });
  }

  const rawHeader = req.headers['x-event-checksum'];
  const headerChecksum = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

  if (!verifyWompiChecksum(body, headerChecksum, eventsSecret)) {
    return res.status(401).json({ error: 'Firma de evento Wompi inválida.' });
  }

  if (body.event !== 'transaction.updated') {
    return res.status(200).json({ received: true, ignored: true });
  }

  const tx = body.data?.transaction;
  const transactionId = typeof tx?.id === 'string' ? tx.id.trim() : '';
  const reference = typeof tx?.reference === 'string' ? tx.reference.trim() : '';

  if (tx?.status !== 'APPROVED') {
    return res.status(200).json({ received: true, ignored: true });
  }

  if (!/^[A-Za-z0-9_-]{1,128}$/.test(transactionId)) {
    return res.status(400).json({ error: 'Identificador de transacción inválido.' });
  }

  // Formato emitido por api/wompi/create-checkout.ts: NUTRIPET_${uid}_${planId}_${uuid}
  const refMatch = reference.match(/^NUTRIPET_([A-Za-z0-9:_-]+)_(pro_monthly|pro_annual)_[A-Za-z0-9-]+$/);
  if (!refMatch) {
    return res.status(200).json({ received: true, ignored: true });
  }

  const [, uid, planId] = refMatch as [string, string, 'pro_monthly' | 'pro_annual'];
  const expectedAmount = planId === 'pro_annual' ? 6_990_000 : 990_000;

  try {
    // Doble verificación en origen contra la API oficial de producción de Wompi
    const wompiBaseUrl = getWompiApiBaseUrl();
    const verificationResponse = await fetch(
      `${wompiBaseUrl}/transactions/${encodeURIComponent(transactionId)}`
    );
    if (!verificationResponse.ok) {
      console.error('Wompi webhook verification failed with status:', verificationResponse.status);
      return res.status(502).json({ error: 'No se pudo verificar la transacción con Wompi.' });
    }

    const verification = await verificationResponse.json() as {
      data?: {
        status?: string;
        reference?: string;
        amount_in_cents?: number;
        currency?: string;
      };
    };
    const verifiedTx = verification.data;
    if (
      verifiedTx?.status !== 'APPROVED' ||
      verifiedTx.currency !== 'COP' ||
      verifiedTx.amount_in_cents !== expectedAmount ||
      verifiedTx.reference !== reference
    ) {
      return res.status(403).json({ error: 'La transacción no coincide con el monto o referencia esperados.' });
    }

    initializeFirebaseAdmin();
    await activateVerifiedPayment({
      uid,
      planId,
      provider: 'wompi',
      transactionId,
      amount: expectedAmount,
      currency: 'COP'
    });

    return res.status(200).json({ received: true, activated: true });
  } catch (error) {
    if (error instanceof PaymentAlreadyProcessedError) {
      return res.status(200).json({ received: true, duplicate: true });
    }
    console.error('Error procesando webhook Wompi:', error);
    return res.status(500).json({ error: 'No se pudo procesar el evento de pago.' });
  }
}
