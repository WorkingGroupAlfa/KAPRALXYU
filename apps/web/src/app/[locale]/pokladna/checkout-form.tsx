'use client';

import * as React from 'react';
import { useForm, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronDown, Phone, ShieldCheck, Undo2 } from 'lucide-react';
import { useFormatter, useMessages, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  buildVatBreakdown,
  checkoutInputSchema,
  FLOORS,
  formatVatRate,
  PIPE_LENGTHS_M,
  quoteInstallation,
  type CheckoutInput,
  type InstallationInput,
  type InstallationTariff,
} from '@karpan/shared';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { CartDto } from '@/lib/cart/queries';
import { lookupIco, placeOrder } from '@/lib/checkout/actions';
import type { PaymentOptionDto } from '@/lib/checkout/payments';
import type { ShippingOptionDto } from '@/lib/checkout/shipping';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

interface Props {
  cart: CartDto;
  shippingOptions: ShippingOptionDto[];
  shippingOptionsWithInstallation: ShippingOptionDto[];
  paymentOptions: PaymentOptionDto[];
  tariff: InstallationTariff;
  hasInstallationServiceInCart: boolean;
  installationConfig: InstallationInput | null;
  standardVatRateBp: number;
  installationVatRateBp: number;
  links: { terms: string; withdrawal: string; privacy: string; cart: string };
  phone: { display: string; href: string };
}

type Values = CheckoutInput;

/**
 * One page, five numbered sections, progress always visible, order summary sticky (desktop) or a
 * collapsible sheet on top (mobile). Validation on blur; errors next to fields with a fix hint.
 * The F-gas section is rendered only when the cart contains pre-charged equipment and is mandatory.
 */
export function CheckoutForm({
  cart,
  shippingOptions,
  shippingOptionsWithInstallation,
  paymentOptions,
  tariff,
  hasInstallationServiceInCart,
  installationConfig,
  standardVatRateBp,
  installationVatRateBp,
  links,
  phone,
}: Props) {
  const t = useTranslations('checkout');
  const tc = useTranslations('common');
  const ti = useTranslations('installation');
  const format = useFormatter();
  const router = useRouter();
  const money = (c: number) => format.number(c / 100, 'currency');
  // Field error texts are looked up by field name (data-driven), each explaining how to fix the value.
  const fieldErrorTexts = useMessages().checkout.fieldErrors as Record<string, string>;
  const [pending, startTransition] = React.useTransition();
  const [icoPending, startIco] = React.useTransition();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const defaultPayment = paymentOptions.find((p) => p.available)?.provider ?? 'bank_transfer';
  const form = useForm<Values>({
    resolver: zodResolver(checkoutInputSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      phone: '',
      isBusiness: false,
      companyName: '',
      ico: '',
      dic: '',
      icDph: '',
      shipping: {
        firstName: '',
        lastName: '',
        companyName: '',
        street: '',
        streetNo: '',
        city: '',
        postalCode: '',
        countryCode: 'SK',
        note: '',
      },
      billingSameAsShipping: true,
      shippingMethodKey: shippingOptions[0]?.key ?? '',
      pickupPointName: '',
      installChoice: hasInstallationServiceInCart ? 'OUR_INSTALLATION' : undefined,
      installerCertNumber: '',
      installation: installationConfig ?? { pipeLengthM: 3, floor: '1', condensatePump: false },
      paymentProvider: defaultPayment,
      customerNote: '',
      termsAccepted: undefined as unknown as true,
      marketingConsent: false,
      website: '',
    },
  });
  const { register, watch, setValue, formState, handleSubmit } = form;
  const e = formState.errors;
  const isBusiness = watch('isBusiness');
  const installChoice = watch('installChoice');
  const shippingMethodKey = watch('shippingMethodKey');
  const paymentProvider = watch('paymentProvider');
  const billingSame = watch('billingSameAsShipping');
  const install = watch('installation') as InstallationInput | undefined;
  const ico = watch('ico');

  const ourInstallation = cart.requiresInstallChoice && installChoice === 'OUR_INSTALLATION';
  const options = ourInstallation ? shippingOptionsWithInstallation : shippingOptions;
  React.useEffect(() => {
    if (!options.some((o) => o.key === shippingMethodKey))
      setValue('shippingMethodKey', options[0]?.key ?? '');
  }, [options, shippingMethodKey, setValue]);

  // --- Client-side preview of totals (SK domestic; server recomputes authoritatively) ---------
  const deviceCents = cart.lines
    .filter((l) => l.requiresCertifiedInstall)
    .reduce((s, l) => s + l.lineTotalCents, 0);
  const installQuote =
    ourInstallation && install ? quoteInstallation(deviceCents, install, tariff) : null;
  const installationCents = installQuote ? installQuote.totalCents - installQuote.deviceCents : 0;
  const cartLinesForTotal = cart.lines.filter((l) => !(ourInstallation && l.isService));
  // Recycling fees are part of the line prices (shown separately as "z toho").
  const goodsCents = cartLinesForTotal.reduce((s, l) => s + l.lineTotalCents, 0);
  const selectedShipping = options.find((o) => o.key === shippingMethodKey);
  const shippingCents = selectedShipping?.priceCents ?? 0;
  const selectedPayment = paymentOptions.find((p) => p.provider === paymentProvider);
  const paymentFeeCents = selectedPayment?.feeCents ?? 0;
  // Coupon discount applies to goods only (validated server-side; mirrored here for the preview).
  const discountCents = Math.min(cart.discountCents, goodsCents);
  const totalCents =
    goodsCents - discountCents + installationCents + shippingCents + paymentFeeCents;
  const vatBreakdown = buildVatBreakdown([
    ...cartLinesForTotal.map((l) => ({ grossCents: l.lineTotalCents, vatRateBp: l.vatRateBp })),
    ...(installationCents
      ? [{ grossCents: installationCents, vatRateBp: installationVatRateBp }]
      : []),
    ...(shippingCents ? [{ grossCents: shippingCents, vatRateBp: standardVatRateBp }] : []),
    ...(paymentFeeCents ? [{ grossCents: paymentFeeCents, vatRateBp: standardVatRateBp }] : []),
  ]);

  // --- Progress ------------------------------------------------------------------------------
  const v = watch();
  const contactDone =
    Boolean(v.email && v.phone && v.shipping?.firstName && v.shipping?.lastName) &&
    !e.email &&
    !e.phone;
  const deliveryDone =
    Boolean(
      v.shipping?.street &&
      v.shipping?.streetNo &&
      v.shipping?.city &&
      v.shipping?.postalCode &&
      v.shippingMethodKey,
    ) && !e.shipping;
  const installDone =
    !cart.requiresInstallChoice ||
    Boolean(
      v.installChoice && (v.installChoice !== 'OWN_CERTIFIED_INSTALLER' || v.installerCertNumber),
    );
  const paymentDone = Boolean(v.paymentProvider);
  type StepKey = 'contact' | 'delivery' | 'installation' | 'payment' | 'summary';
  const steps: Array<{ key: StepKey; done: boolean }> = [
    { key: 'contact', done: contactDone },
    { key: 'delivery', done: deliveryDone },
    ...(cart.requiresInstallChoice ? [{ key: 'installation' as const, done: installDone }] : []),
    { key: 'payment', done: paymentDone },
    { key: 'summary', done: false },
  ];

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await placeOrder(values);
      if (!result.ok) {
        if (result.fields) {
          for (const [path, code] of Object.entries(result.fields)) {
            form.setError(path as FieldPath<Values>, { message: code });
          }
        }
        setServerError(t(`errors.${result.code}`, { detail: result.message ?? '' }));
        return;
      }
      window.dispatchEvent(new Event('karpan:cart'));
      if (result.next === 'redirect' && result.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return;
      }
      if (result.next === 'stripe') {
        router.push({
          pathname: '/pokladna/platba/[orderNumber]',
          params: { orderNumber: result.orderNumber },
          query: { t: result.accessToken },
        });
        return;
      }
      router.push({
        pathname: '/pokladna/dakujeme/[orderNumber]',
        params: { orderNumber: result.orderNumber },
        query: { t: result.accessToken },
      });
    });
  });

  const fillFromRegistry = () => {
    startIco(async () => {
      const r = await lookupIco(ico ?? '');
      if (r.found) {
        if (r.companyName) setValue('companyName', r.companyName, { shouldValidate: true });
        if (r.dic) setValue('dic', r.dic);
        if (r.icDph) setValue('icDph', r.icDph);
        if (r.street) setValue('shipping.street', r.street);
        if (r.streetNo) setValue('shipping.streetNo', r.streetNo);
        if (r.city) setValue('shipping.city', r.city);
        if (r.postalCode) setValue('shipping.postalCode', r.postalCode);
        toast(t('b2b.lookupDone'));
      } else {
        toast(r.checked ? t('b2b.lookupNotFound') : t('b2b.lookupUnavailable'));
      }
    });
  };

  const err = (path: string, fallbackKey?: string): string | undefined => {
    const node = path
      .split('.')
      .reduce<unknown>(
        (acc, key) =>
          acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[key] : undefined,
        e,
      ) as { message?: string } | undefined;
    if (!node) return undefined;
    const field = fallbackKey ?? path.split('.').pop() ?? 'generic';
    if (node.message === 'business_required')
      return fieldErrorTexts['installChoiceBusiness'] ?? fieldErrorTexts['generic'];
    return fieldErrorTexts[field] ?? fieldErrorTexts['generic'];
  };

  const sectionNumber = (key: string) => steps.findIndex((s) => s.key === key) + 1;

  return (
    <form noValidate onSubmit={onSubmit} className="mt-8 grid gap-10 lg:grid-cols-12">
      {/* Progress */}
      <nav aria-label={t('progress')} className="lg:col-span-12">
        <ol className="flex flex-wrap gap-x-6 gap-y-2 border-b border-border pb-4 text-sm">
          {steps.map((s, i) => (
            <li
              key={s.key}
              className={cn('flex items-center gap-2', s.done ? 'text-ink' : 'text-steel')}
            >
              <span
                className={cn(
                  'data inline-flex size-6 items-center justify-center rounded-full border text-xs',
                  s.done ? 'border-success bg-success text-paper' : 'border-border-strong',
                )}
                aria-hidden="true"
              >
                {s.done ? <Check className="size-3.5" strokeWidth={2.5} /> : i + 1}
              </span>
              <a
                href={`#step-${s.key}`}
                className="inline-flex min-h-6 items-center no-underline hover:underline"
              >
                {t(`steps.${s.key}`)}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* Mobile summary */}
      <details className="rounded border border-border lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
          <span>{t('summary.title')}</span>
          <span className="flex items-center gap-2">
            <span className="font-display tabular-nums">{money(totalCents)}</span>
            <ChevronDown className="size-4" aria-hidden="true" strokeWidth={1.5} />
          </span>
        </summary>
        <div className="border-t border-border px-4 py-3">
          <Summary />
        </div>
      </details>

      <div className="flex flex-col gap-12 lg:col-span-7">
        {/* 1 CONTACT */}
        <section id="step-contact" aria-labelledby="h-contact" className="scroll-mt-24">
          <h2 id="h-contact" className="flex items-baseline gap-3">
            <span className="data text-lg text-steel">
              {String(sectionNumber('contact')).padStart(2, '0')}
            </span>
            {t('steps.contact')}
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Field label={t('fields.email')} required error={err('email')}>
              <Input type="email" autoComplete="email" inputMode="email" {...register('email')} />
            </Field>
            <Field
              label={t('fields.phone')}
              required
              hint={t('fields.phoneHint')}
              error={err('phone')}
            >
              <Input
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder={t('placeholders.phone')}
                data
                {...register('phone')}
              />
            </Field>
            <Field
              label={t('fields.firstName')}
              required
              error={err('shipping.firstName', 'firstName')}
            >
              <Input autoComplete="given-name" {...register('shipping.firstName')} />
            </Field>
            <Field
              label={t('fields.lastName')}
              required
              error={err('shipping.lastName', 'lastName')}
            >
              <Input autoComplete="family-name" {...register('shipping.lastName')} />
            </Field>
          </div>
          <label className="mt-5 flex min-h-12 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              className="size-5 shrink-0 accent-frost"
              {...register('isBusiness')}
            />
            <span className="font-semibold">{t('b2b.toggle')}</span>
          </label>
          {isBusiness ? (
            <div className="mt-3 grid gap-4 rounded border border-border bg-surface p-4 md:grid-cols-2">
              <Field label={t('b2b.ico')} required error={err('ico')} className="md:col-span-1">
                <div className="flex gap-2">
                  <Input inputMode="numeric" data placeholder="12345678" {...register('ico')} />
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    loading={icoPending}
                    onClick={fillFromRegistry}
                    className="shrink-0"
                  >
                    {t('b2b.lookup')}
                  </Button>
                </div>
              </Field>
              <Field label={t('b2b.companyName')} required error={err('companyName')}>
                <Input autoComplete="organization" {...register('companyName')} />
              </Field>
              <Field label={t('b2b.dic')} optionalLabel={t('optional')} error={err('dic')}>
                <Input inputMode="numeric" data {...register('dic')} />
              </Field>
              <Field
                label={t('b2b.icDph')}
                optionalLabel={t('optional')}
                hint={t('b2b.icDphHint')}
                error={err('icDph')}
              >
                <Input data placeholder={t('placeholders.vatId')} {...register('icDph')} />
              </Field>
            </div>
          ) : null}
        </section>

        {/* 2 DELIVERY */}
        <section id="step-delivery" aria-labelledby="h-delivery" className="scroll-mt-24">
          <h2 id="h-delivery" className="flex items-baseline gap-3">
            <span className="data text-lg text-steel">
              {String(sectionNumber('delivery')).padStart(2, '0')}
            </span>
            {t('steps.delivery')}
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-6">
            <Field
              label={t('fields.street')}
              required
              error={err('shipping.street', 'street')}
              className="md:col-span-4"
            >
              <Input autoComplete="address-line1" {...register('shipping.street')} />
            </Field>
            <Field
              label={t('fields.streetNo')}
              required
              error={err('shipping.streetNo', 'streetNo')}
              className="md:col-span-2"
            >
              <Input {...register('shipping.streetNo')} />
            </Field>
            <Field
              label={t('fields.city')}
              required
              error={err('shipping.city', 'city')}
              className="md:col-span-3"
            >
              <Input autoComplete="address-level2" {...register('shipping.city')} />
            </Field>
            <Field
              label={t('fields.postalCode')}
              required
              error={err('shipping.postalCode', 'postalCode')}
              className="md:col-span-1"
            >
              <Input
                autoComplete="postal-code"
                inputMode="numeric"
                data
                placeholder={t('placeholders.postalCode')}
                {...register('shipping.postalCode')}
              />
            </Field>
            <Field label={t('fields.country')} className="md:col-span-2">
              <Select
                options={[{ value: 'SK', label: t('fields.countrySK') }]}
                {...register('shipping.countryCode')}
              />
            </Field>
            <Field
              label={t('fields.addressNote')}
              optionalLabel={t('optional')}
              className="md:col-span-6"
            >
              <Input
                placeholder={t('fields.addressNotePlaceholder')}
                {...register('shipping.note')}
              />
            </Field>
          </div>

          <fieldset className="mt-6">
            <legend className="mb-3 font-semibold">{t('shipping.title')}</legend>
            {options.length === 0 ? <p className="text-error">{t('shipping.none')}</p> : null}
            <div className="flex flex-col gap-2">
              {options.map((o) => (
                <label
                  key={o.key}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded border p-4',
                    shippingMethodKey === o.key
                      ? 'border-ink'
                      : 'border-border hover:border-border-strong',
                  )}
                >
                  <input
                    type="radio"
                    value={o.key}
                    className="mt-1 size-5 shrink-0 accent-frost"
                    {...register('shippingMethodKey')}
                  />
                  <span className="flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">{o.name}</span>
                      <span className="data font-semibold">
                        {o.priceCents === 0 ? t('shipping.free') : money(o.priceCents)}
                      </span>
                    </span>
                    {o.description ? (
                      <span className="mt-1 block text-sm text-steel">{o.description}</span>
                    ) : null}
                  </span>
                </label>
              ))}
            </div>
            {err('shippingMethodKey') ? (
              <p role="alert" className="mt-2 text-sm text-error">
                {err('shippingMethodKey')}
              </p>
            ) : null}
          </fieldset>
          {selectedShipping?.requiresPickupPoint ? (
            <Field
              label={t('shipping.pickupPoint')}
              required
              hint={t('shipping.pickupPointHint')}
              error={err('pickupPointName')}
              className="mt-4"
            >
              <Input
                placeholder={t('shipping.pickupPointPlaceholder')}
                {...register('pickupPointName')}
              />
            </Field>
          ) : null}

          <label className="mt-6 flex min-h-12 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              className="size-5 shrink-0 accent-frost"
              {...register('billingSameAsShipping')}
            />
            <span>{t('billing.same')}</span>
          </label>
          {!billingSame ? (
            <div className="mt-3 grid gap-4 rounded border border-border p-4 md:grid-cols-6">
              <Field
                label={t('fields.firstName')}
                required
                error={err('billing.firstName', 'firstName')}
                className="md:col-span-3"
              >
                <Input {...register('billing.firstName')} />
              </Field>
              <Field
                label={t('fields.lastName')}
                required
                error={err('billing.lastName', 'lastName')}
                className="md:col-span-3"
              >
                <Input {...register('billing.lastName')} />
              </Field>
              <Field
                label={t('fields.street')}
                required
                error={err('billing.street', 'street')}
                className="md:col-span-4"
              >
                <Input {...register('billing.street')} />
              </Field>
              <Field
                label={t('fields.streetNo')}
                required
                error={err('billing.streetNo', 'streetNo')}
                className="md:col-span-2"
              >
                <Input {...register('billing.streetNo')} />
              </Field>
              <Field
                label={t('fields.city')}
                required
                error={err('billing.city', 'city')}
                className="md:col-span-4"
              >
                <Input {...register('billing.city')} />
              </Field>
              <Field
                label={t('fields.postalCode')}
                required
                error={err('billing.postalCode', 'postalCode')}
                className="md:col-span-2"
              >
                <Input data {...register('billing.postalCode')} />
              </Field>
              <input type="hidden" value="SK" {...register('billing.countryCode')} />
            </div>
          ) : null}
        </section>

        {/* 3 INSTALLATION (F-gas) */}
        {cart.requiresInstallChoice ? (
          <section id="step-installation" aria-labelledby="h-installation" className="scroll-mt-24">
            <h2 id="h-installation" className="flex items-baseline gap-3">
              <span className="data text-lg text-steel">
                {String(sectionNumber('installation')).padStart(2, '0')}
              </span>
              {t('steps.installation')}
            </h2>
            <div className="mt-4 rounded border border-border bg-surface p-4 text-sm">
              <p>{t('fgas.notice')}</p>
            </div>
            <fieldset className="mt-4">
              <legend className="sr-only">{t('fgas.legend')}</legend>
              <div className="flex flex-col gap-2">
                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded border p-4',
                    installChoice === 'OUR_INSTALLATION'
                      ? 'border-ink'
                      : 'border-border hover:border-border-strong',
                  )}
                >
                  <input
                    type="radio"
                    value="OUR_INSTALLATION"
                    className="mt-1 size-5 shrink-0 accent-frost"
                    {...register('installChoice')}
                  />
                  <span className="flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">{t('fgas.ours')}</span>
                      {installQuote ? (
                        <span className="data font-semibold">
                          {money(installQuote.totalCents - installQuote.deviceCents)}
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-1 block text-sm text-steel">{t('fgas.oursBody')}</span>
                  </span>
                </label>
                {ourInstallation ? (
                  <div className="ml-7 grid gap-4 rounded border border-border p-4 sm:grid-cols-3">
                    <Field label={ti('pipeLength')}>
                      <Select
                        options={PIPE_LENGTHS_M.map((m) => ({ value: String(m), label: `${m} m` }))}
                        {...register('installation.pipeLengthM')}
                      />
                    </Field>
                    <Field label={ti('floor')}>
                      <Select
                        options={FLOORS.map((f) => ({
                          value: f,
                          label: f === '0' ? ti('groundFloor') : f,
                        }))}
                        {...register('installation.floor')}
                      />
                    </Field>
                    <label className="flex min-h-12 cursor-pointer items-center gap-2 self-end text-base">
                      <input
                        type="checkbox"
                        className="size-5 shrink-0 accent-frost"
                        {...register('installation.condensatePump')}
                      />
                      {ti('condensatePump')}
                    </label>
                    {installQuote ? (
                      <dl className="sm:col-span-3 divide-y divide-border border-y border-border text-sm">
                        {installQuote.lines
                          .filter((l) => l.key !== 'device')
                          .map((l) => (
                            <div key={l.key} className="flex justify-between py-1.5">
                              <dt className="text-steel">{ti(`lines.${l.key}`)}</dt>
                              <dd className="data">{money(l.cents)}</dd>
                            </div>
                          ))}
                      </dl>
                    ) : null}
                    <p className="text-sm text-steel sm:col-span-3">{t('fgas.oursSchedule')}</p>
                  </div>
                ) : null}

                <label
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded border p-4',
                    installChoice === 'OWN_CERTIFIED_INSTALLER'
                      ? 'border-ink'
                      : 'border-border hover:border-border-strong',
                  )}
                >
                  <input
                    type="radio"
                    value="OWN_CERTIFIED_INSTALLER"
                    className="mt-1 size-5 shrink-0 accent-frost"
                    {...register('installChoice')}
                  />
                  <span className="flex-1">
                    <span className="font-semibold">{t('fgas.own')}</span>
                    <span className="mt-1 block text-sm text-steel">{t('fgas.ownBody')}</span>
                  </span>
                </label>
                {installChoice === 'OWN_CERTIFIED_INSTALLER' ? (
                  <Field
                    label={t('fgas.certNumber')}
                    required
                    hint={t('fgas.certHint')}
                    error={err('installerCertNumber')}
                    className="ml-7"
                  >
                    <Input
                      data
                      placeholder={t('placeholders.certNumber')}
                      {...register('installerCertNumber')}
                    />
                  </Field>
                ) : null}

                <label
                  className={cn(
                    'flex items-start gap-3 rounded border p-4',
                    !isBusiness ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                    installChoice === 'CERTIFIED_BUSINESS'
                      ? 'border-ink'
                      : 'border-border hover:border-border-strong',
                  )}
                >
                  <input
                    type="radio"
                    value="CERTIFIED_BUSINESS"
                    className="mt-1 size-5 shrink-0 accent-frost"
                    disabled={!isBusiness}
                    {...register('installChoice')}
                  />
                  <span className="flex-1">
                    <span className="font-semibold">{t('fgas.business')}</span>
                    <span className="mt-1 block text-sm text-steel">
                      {isBusiness ? t('fgas.businessBody') : t('fgas.businessDisabled')}
                    </span>
                  </span>
                </label>
                {installChoice === 'CERTIFIED_BUSINESS' ? (
                  <Field
                    label={t('fgas.businessCertNumber')}
                    required
                    hint={t('fgas.certHint')}
                    error={err('installerCertNumber')}
                    className="ml-7"
                  >
                    <Input
                      data
                      placeholder={t('placeholders.certNumber')}
                      {...register('installerCertNumber')}
                    />
                  </Field>
                ) : null}
              </div>
              {err('installChoice') ? (
                <p role="alert" className="mt-2 text-sm text-error">
                  {err('installChoice')}
                </p>
              ) : null}
            </fieldset>
          </section>
        ) : null}

        {/* 4 PAYMENT */}
        <section id="step-payment" aria-labelledby="h-payment" className="scroll-mt-24">
          <h2 id="h-payment" className="flex items-baseline gap-3">
            <span className="data text-lg text-steel">
              {String(sectionNumber('payment')).padStart(2, '0')}
            </span>
            {t('steps.payment')}
          </h2>
          <fieldset className="mt-5">
            <legend className="sr-only">{t('payment.legend')}</legend>
            <div className="flex flex-col gap-2">
              {paymentOptions.map((p) => (
                <label
                  key={p.provider}
                  className={cn(
                    'flex items-start gap-3 rounded border p-4',
                    !p.available ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                    paymentProvider === p.provider
                      ? 'border-ink'
                      : 'border-border hover:border-border-strong',
                  )}
                >
                  <input
                    type="radio"
                    value={p.provider}
                    className="mt-1 size-5 shrink-0 accent-frost"
                    disabled={!p.available}
                    {...register('paymentProvider')}
                  />
                  <span className="flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">
                        {t(`payment.methods.${p.provider}.title`)}
                      </span>
                      <span className="data font-semibold">
                        {p.feeCents ? `+ ${money(p.feeCents)}` : t('payment.noFee')}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-steel">
                      {p.available
                        ? t(`payment.methods.${p.provider}.body`)
                        : t('payment.limit', { max: money(200_000) })}
                    </span>
                  </span>
                </label>
              ))}
            </div>
            {err('paymentProvider') ? (
              <p role="alert" className="mt-2 text-sm text-error">
                {err('paymentProvider')}
              </p>
            ) : null}
          </fieldset>
        </section>

        {/* 5 SUMMARY */}
        <section id="step-summary" aria-labelledby="h-summary" className="scroll-mt-24">
          <h2 id="h-summary" className="flex items-baseline gap-3">
            <span className="data text-lg text-steel">
              {String(sectionNumber('summary')).padStart(2, '0')}
            </span>
            {t('steps.summary')}
          </h2>
          <Field label={t('fields.note')} optionalLabel={t('optional')} className="mt-5">
            <Textarea
              rows={3}
              placeholder={t('fields.notePlaceholder')}
              {...register('customerNote')}
            />
          </Field>
          <div className="mt-5 flex flex-col gap-3">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0 accent-frost"
                aria-invalid={e.termsAccepted ? true : undefined}
                {...register('termsAccepted')}
              />
              <span className="text-sm leading-6">
                {t.rich('terms.accept', {
                  terms: (chunks) => (
                    <a href={links.terms} target="_blank" rel="noopener noreferrer">
                      {chunks}
                    </a>
                  ),
                  withdrawal: (chunks) => (
                    <a href={links.withdrawal} target="_blank" rel="noopener noreferrer">
                      {chunks}
                    </a>
                  ),
                  privacy: (chunks) => (
                    <a href={links.privacy} target="_blank" rel="noopener noreferrer">
                      {chunks}
                    </a>
                  ),
                })}
              </span>
            </label>
            {e.termsAccepted ? (
              <p role="alert" className="text-sm text-error">
                {t('terms.required')}
              </p>
            ) : null}
            {ourInstallation ? (
              <p className="rounded border border-border bg-surface p-3 text-sm">
                {t('terms.serviceStart')}
              </p>
            ) : null}
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 size-5 shrink-0 accent-frost"
                {...register('marketingConsent')}
              />
              <span className="text-sm leading-6 text-steel">{t('terms.marketing')}</span>
            </label>
          </div>
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
            {...register('website')}
          />
          {serverError ? (
            <p
              role="alert"
              className="mt-4 rounded border border-error/40 bg-error-tint px-4 py-3 text-sm text-error"
            >
              {serverError}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button type="submit" size="lg" loading={pending} className="sm:min-w-72">
              {t('submit')}
            </Button>
            <span className="text-sm text-steel">
              {t('submitHint', { total: money(totalCents) })}
            </span>
          </div>
        </section>
      </div>

      {/* Desktop summary */}
      <aside className="hidden lg:col-span-5 lg:block" aria-label={t('summary.title')}>
        <div className="sticky top-24 rounded border border-border p-5">
          <h2 className="text-lg">{t('summary.title')}</h2>
          <div className="mt-4">
            <Summary />
          </div>
        </div>
      </aside>
    </form>
  );

  function Summary() {
    return (
      <div className="flex flex-col gap-3 text-sm">
        <ul className="flex flex-col divide-y divide-border">
          {cartLinesForTotal.map((l) => (
            <li key={l.id} className="flex justify-between gap-3 py-2">
              <span>
                <span className="font-semibold">{l.name}</span>
                {l.variantLabel ? <span className="text-steel"> · {l.variantLabel}</span> : null}
                <span className="data block text-xs text-steel">
                  {l.quantity} × {money(l.unitPriceCents)}
                </span>
              </span>
              <span className="data shrink-0">{money(l.lineTotalCents)}</span>
            </li>
          ))}
          {ourInstallation && installQuote ? (
            <li className="flex justify-between gap-3 py-2">
              <span>
                <span className="font-semibold">{t('summary.installation')}</span>
                <span className="block text-xs text-steel">{ti('note').split('.')[0]}</span>
              </span>
              <span className="data shrink-0">{money(installationCents)}</span>
            </li>
          ) : null}
        </ul>
        <dl className="flex flex-col gap-1 border-t border-border pt-3">
          {cart.recyclingFeesCents ? (
            <div className="flex justify-between">
              <dt className="text-steel">{t('summary.recyclingFeeOfWhich')}</dt>
              <dd className="data">{money(cart.recyclingFeesCents)}</dd>
            </div>
          ) : null}
          {discountCents > 0 && cart.coupon ? (
            <div className="flex justify-between">
              <dt className="text-steel">{t('summary.discount', { code: cart.coupon.code })}</dt>
              <dd className="data">−{money(discountCents)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-steel">{t('summary.shipping')}</dt>
            <dd className="data">
              {selectedShipping
                ? shippingCents === 0
                  ? t('shipping.free')
                  : money(shippingCents)
                : '—'}
            </dd>
          </div>
          {paymentFeeCents ? (
            <div className="flex justify-between">
              <dt className="text-steel">{t('summary.paymentFee')}</dt>
              <dd className="data">{money(paymentFeeCents)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between">
            <dt className="text-steel">{t('summary.net')}</dt>
            <dd className="data">
              {money(totalCents - vatBreakdown.reduce((s, x) => s + x.vatCents, 0))}
            </dd>
          </div>
          {vatBreakdown.map((x) => (
            <div key={x.vatRateBp} className="flex justify-between">
              <dt className="text-steel">
                {t('summary.vat', { rate: formatVatRate(x.vatRateBp) })}
              </dt>
              <dd className="data">{money(x.vatCents)}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-baseline justify-between border-t border-border pt-3">
          <span className="font-semibold">{t('summary.total')}</span>
          <span className="font-display text-2xl font-semibold tabular-nums">
            {money(totalCents)}
          </span>
        </div>
        <p className="-mt-2 text-right text-xs text-steel">{tc('withVat')}</p>
        <ul className="mt-2 flex flex-col gap-1.5 border-t border-border pt-3 text-xs text-steel">
          <li className="flex items-center gap-2">
            <Undo2 className="size-3.5" aria-hidden="true" strokeWidth={1.5} />
            {t('trust.returns')}
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="size-3.5" aria-hidden="true" strokeWidth={1.5} />
            {t('trust.payment')}
          </li>
          <li className="flex items-center gap-2">
            <Phone className="size-3.5" aria-hidden="true" strokeWidth={1.5} />
            <a
              href={phone.href}
              className="data inline-flex min-h-6 items-center font-semibold text-ink"
            >
              {phone.display}
            </a>
          </li>
        </ul>
        <a href={links.cart} className="inline-flex min-h-6 items-center text-sm">
          {t('backToCart')}
        </a>
      </div>
    );
  }
}
