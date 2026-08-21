import { NotConfiguredError } from '../errors.js';
import type { Cents } from '../money.js';
import type {
  CreatePaymentInput,
  CreatePaymentResult,
  PaymentMethodKind,
  PaymentProvider,
  PaymentStatus,
  RefundResult,
  WebhookEvent,
} from './provider.js';

/**
 * Bank transfer (prevod): the order waits for a manual "mark as paid" in the admin.
 * Payment instructions: IBAN, variable symbol (= order number without the dash), amount,
 * due date and a PAY by square payload for the QR code.
 */

export interface BankTransferConfig {
  iban: string | undefined;
  bic?: string | undefined;
  accountHolder?: string | undefined;
  dueDays?: number;
}

/** Variable symbol: digits only, max 10 (Slovak banking convention). "26-000123" → "26000123". */
export function variableSymbolFromOrderNumber(orderNumber: string): string {
  return orderNumber.replace(/\D/g, '').slice(0, 10);
}

/**
 * PAY by square (SBA standard, v1.1.0) data string — the tab-separated payload before
 * CRC32 + LZMA compression + base32hex encoding. Field order per specification.
 */
export function buildPayBySquareData(input: {
  amountCents: Cents;
  currency: 'EUR';
  variableSymbol: string;
  iban: string;
  bic?: string;
  dueDate?: Date;
  note?: string;
  beneficiaryName?: string;
}): string {
  const amount = (input.amountCents / 100).toFixed(2);
  const due = input.dueDate ? input.dueDate.toISOString().slice(0, 10).replace(/-/g, '') : '';
  const fields = [
    '', // InvoiceID
    '1', // Payments count
    '1', // PaymentOptions: 1 = paymentorder
    amount,
    input.currency,
    due, // PaymentDueDate YYYYMMDD
    input.variableSymbol,
    '', // ConstantSymbol
    '', // SpecificSymbol
    '', // OriginatorsReferenceInformation
    input.note ?? '', // PaymentNote
    '1', // BankAccounts count
    input.iban.replace(/\s+/g, ''),
    input.bic ?? '',
    '0', // StandingOrderExt
    '0', // DirectDebitExt
    input.beneficiaryName ?? '',
    '', // BeneficiaryAddressLine1
    '', // BeneficiaryAddressLine2
  ];
  return fields.join('\t');
}

/** CRC32 (IEEE) of a UTF-8 string, as required by the PAY by square envelope. */
export function crc32(input: string): number {
  const bytes = new TextEncoder().encode(input);
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Renders the QR payload for PAY by square: CRC32-prefixed data → LZMA (lc=3, lp=0, pb=2, dict 128 KiB) →
 * base32hex. LZMA compression and QR rasterisation need a library that is not in the approved stack;
 * until one is approved this returns null and the proforma shows the transfer details as text.
 * TODO: implement LZMA + base32hex encoding and SVG QR rendering (interface is final).
 */
export function renderPayBySquare(_data: string): { svg: string; payload: string } | null {
  return null;
}

export class BankTransferProvider implements PaymentProvider {
  readonly key = 'bank_transfer';
  readonly supportedMethods: readonly PaymentMethodKind[] = ['BANK_TRANSFER'];

  constructor(private readonly config: BankTransferConfig) {}

  get isConfigured(): boolean {
    return Boolean(this.config.iban);
  }

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    if (!this.config.iban) throw new NotConfiguredError('Bank transfer', ['BANK_IBAN']);
    const variableSymbol = variableSymbolFromOrderNumber(input.orderNumber);
    const dueAt = new Date(Date.now() + (this.config.dueDays ?? 5) * 24 * 60 * 60 * 1000);
    const payBySquare = buildPayBySquareData({
      amountCents: input.amountCents,
      currency: input.currency,
      variableSymbol,
      iban: this.config.iban,
      bic: this.config.bic,
      dueDate: dueAt,
      note: `Objednavka ${input.orderNumber}`,
      beneficiaryName: this.config.accountHolder,
    });
    return {
      kind: 'OFFLINE',
      providerPaymentId: `bt_${input.orderNumber}`,
      instructions: {
        iban: this.config.iban,
        bic: this.config.bic,
        accountHolder: this.config.accountHolder,
        variableSymbol,
        amountCents: input.amountCents,
        payBySquare,
        dueAt,
      },
    };
  }

  async handleWebhook(): Promise<WebhookEvent> {
    // Bank transfers have no webhook; payments are confirmed manually in the admin.
    throw new Error('Bank transfer has no webhook');
  }

  async refund(paymentId: string, amountCents: Cents): Promise<RefundResult> {
    // Manual bank refund; the admin records it. Returned as pending so the UI asks for confirmation.
    return {
      providerRefundId: `manual_${paymentId}_${amountCents}`,
      amountCents,
      status: 'PENDING',
    };
  }

  async getStatus(): Promise<PaymentStatus> {
    return 'INITIATED';
  }
}
