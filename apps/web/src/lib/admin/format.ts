/** Admin-side formatting (Slovak locale, EUR cents). Server and client safe. */
const money = new Intl.NumberFormat('sk-SK', { style: 'currency', currency: 'EUR' });
const date = new Intl.DateTimeFormat('sk-SK', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
});
const dateTime = new Intl.DateTimeFormat('sk-SK', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const fmt = {
  money: (cents: number) => money.format(cents / 100),
  date: (d: Date | string) => date.format(new Date(d)),
  dateTime: (d: Date | string) => dateTime.format(new Date(d)),
  int: (n: number) => new Intl.NumberFormat('sk-SK').format(n),
};
