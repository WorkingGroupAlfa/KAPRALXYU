import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    timeZone: 'Europe/Bratislava',
    // Intl formats shared across the app: never format prices/dates by hand.
    formats: {
      number: {
        currency: {
          style: 'currency',
          currency: 'EUR',
          currencyDisplay: 'narrowSymbol',
          minimumFractionDigits: 2,
        },
        currencyRounded: {
          style: 'currency',
          currency: 'EUR',
          currencyDisplay: 'narrowSymbol',
          maximumFractionDigits: 0,
        },
        kw: { maximumFractionDigits: 1 },
      },
      dateTime: {
        short: { day: 'numeric', month: 'numeric', year: 'numeric' },
        long: { day: 'numeric', month: 'long', year: 'numeric' },
      },
    },
  };
});
