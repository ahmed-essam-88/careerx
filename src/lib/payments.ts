import 'server-only';
import { prisma } from './db';
import { getSettings } from './settings';
import { formatMoney } from './utils';

export type CheckoutInstruction = {
  orderId: string;
  invoiceNo: string;
  amountLabel: string;
  method: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  iban: string;
  instructions: string;
  supportEmail: string;
};

/**
 * Provider-independent payment architecture.
 *
 * The only provider enabled by default is `manual`: the customer pays by bank
 * transfer and an administrator verifies the transfer reference. No card data
 * is ever collected or stored by CAREERX.
 *
 * A gateway can be added by implementing this interface and setting
 * PAYMENT_PROVIDER. Until a real gateway is configured, `gateway` throws instead
 * of pretending a payment succeeded.
 */
export interface PaymentProvider {
  code: string;
  label: string;
  available(): boolean;
  describe(orderId: string): Promise<CheckoutInstruction>;
  verify?(payload: unknown, signature?: string | null): Promise<{ ok: boolean; providerRef?: string; reason?: string }>;
}

const manualProvider: PaymentProvider = {
  code: 'MANUAL_TRANSFER',
  label: 'Bank transfer (verified by an administrator)',
  available: () => true,
  async describe(orderId) {
    const [order, settings] = await Promise.all([
      prisma.order.findUnique({ where: { id: orderId } }),
      getSettings(),
    ]);
    if (!order) throw new Error('Order not found');
    return {
      orderId: order.id,
      invoiceNo: order.invoiceNo,
      amountLabel: formatMoney(order.amountCents, order.currency),
      method: order.method,
      bankName: settings['payments.bankName'] ?? '',
      accountName: settings['payments.accountName'] ?? '',
      accountNumber: settings['payments.accountNumber'] ?? '',
      iban: settings['payments.iban'] ?? '',
      instructions: settings['payments.instructions'] ?? '',
      supportEmail: settings['site.supportEmail'] ?? '',
    };
  },
};

const gatewayProvider: PaymentProvider = {
  code: process.env.PAYMENT_PROVIDER ?? 'GATEWAY',
  label: 'Online payment gateway',
  available: () => Boolean(process.env.PAYMENT_PROVIDER && process.env.PAYMENT_API_KEY),
  async describe() {
    throw new Error(
      'No online payment gateway is configured. CAREERX does not simulate successful card payments. ' +
        'Set PAYMENT_PROVIDER and PAYMENT_API_KEY, or use the manual transfer flow.',
    );
  },
  async verify() {
    return { ok: false, reason: 'Gateway not configured' };
  },
};

export function getProvider(code?: string): PaymentProvider {
  if (code && code !== 'MANUAL_TRANSFER') return gatewayProvider;
  return manualProvider;
}

export async function nextInvoiceNo(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.order.count();
  return `CX-${year}-${String(count + 1).padStart(5, '0')}`;
}
