import { useTranslations } from 'next-intl';

export function SkipLink() {
  const t = useTranslations('common');
  return (
    <a href="#main" className="sr-only-focusable rounded font-semibold">
      {t('skipToContent')}
    </a>
  );
}
