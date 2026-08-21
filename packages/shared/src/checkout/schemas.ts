import { z } from 'zod';
import { emailSchema, icoSchema, phoneSchema, skPostalCodeSchema } from '../schemas/common.js';
import { installationInputSchema } from '../schemas/installation.js';
import { INSTALL_CHOICES, INSTALLER_CERT_PATTERN } from './fgas.js';

/** Checkout payload validated at the Server Action boundary. Nothing optional beyond what law and logistics need. */

export const addressSchema = z.object({
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  companyName: z.string().trim().max(160).optional().or(z.literal('')),
  street: z.string().trim().min(2).max(120),
  streetNo: z.string().trim().min(1).max(20),
  city: z.string().trim().min(2).max(120),
  postalCode: skPostalCodeSchema,
  countryCode: z.literal('SK'),
  note: z.string().trim().max(300).optional().or(z.literal('')),
});

export const PAYMENT_PROVIDER_KEYS = ['stripe', 'bank_transfer', 'cod', 'comgate'] as const;
export type PaymentProviderKey = (typeof PAYMENT_PROVIDER_KEYS)[number];

export const checkoutInputSchema = z
  .object({
    email: emailSchema,
    phone: phoneSchema,
    isBusiness: z.boolean().default(false),
    companyName: z.string().trim().max(160).optional().or(z.literal('')),
    ico: icoSchema.optional().or(z.literal('')),
    dic: z
      .string()
      .trim()
      .regex(/^\d{10}$/)
      .optional()
      .or(z.literal('')),
    icDph: z
      .string()
      .trim()
      .regex(/^SK\d{10}$/i)
      .optional()
      .or(z.literal('')),
    shipping: addressSchema,
    billingSameAsShipping: z.boolean().default(true),
    billing: addressSchema.optional(),
    shippingMethodKey: z.string().min(1),
    pickupPointName: z.string().trim().max(160).optional().or(z.literal('')),
    /** F-gas choice; required when the cart contains pre-charged equipment (enforced in the action). */
    installChoice: z.enum(INSTALL_CHOICES).optional(),
    installerCertNumber: z
      .string()
      .trim()
      .regex(INSTALLER_CERT_PATTERN)
      .optional()
      .or(z.literal('')),
    installation: installationInputSchema.optional(),
    paymentProvider: z.enum(PAYMENT_PROVIDER_KEYS),
    customerNote: z.string().trim().max(1000).optional().or(z.literal('')),
    termsAccepted: z.literal(true),
    marketingConsent: z.boolean().default(false),
    /** Honeypot: must stay empty. */
    website: z.string().max(0).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.isBusiness) {
      if (!value.companyName)
        ctx.addIssue({ code: 'custom', path: ['companyName'], message: 'required' });
      if (!value.ico) ctx.addIssue({ code: 'custom', path: ['ico'], message: 'required' });
    }
    if (!value.billingSameAsShipping && !value.billing) {
      ctx.addIssue({ code: 'custom', path: ['billing'], message: 'required' });
    }
    // F-gas (Reg. (EU) 2024/573 art. 11(5)): without our installation the buyer must identify the
    // certified person/company by certificate number — for own installers AND for certified businesses.
    if (
      (value.installChoice === 'OWN_CERTIFIED_INSTALLER' ||
        value.installChoice === 'CERTIFIED_BUSINESS') &&
      !value.installerCertNumber
    ) {
      ctx.addIssue({ code: 'custom', path: ['installerCertNumber'], message: 'required' });
    }
    if (value.installChoice === 'CERTIFIED_BUSINESS' && (!value.isBusiness || !value.ico)) {
      ctx.addIssue({ code: 'custom', path: ['installChoice'], message: 'business_required' });
    }
    if (value.shippingMethodKey === 'pickup-point' && !value.pickupPointName) {
      ctx.addIssue({ code: 'custom', path: ['pickupPointName'], message: 'required' });
    }
  });

export type CheckoutInput = z.input<typeof checkoutInputSchema>;
export type CheckoutValues = z.output<typeof checkoutInputSchema>;
