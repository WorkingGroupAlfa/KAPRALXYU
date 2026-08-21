import { useTranslations } from 'next-intl';
import { ButtonLink } from '@/components/ui/button';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <section className="container-content section-gap">
      <p className="eyebrow">404</p>
      <h1 className="mt-3">{t('title')}</h1>
      <p className="mt-4 max-w-[34rem] text-steel">{t('body')}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">{t('home')}</ButtonLink>
        <ButtonLink href="/vyhladavanie" variant="secondary">
          {t('search')}
        </ButtonLink>
      </div>
    </section>
  );
}
