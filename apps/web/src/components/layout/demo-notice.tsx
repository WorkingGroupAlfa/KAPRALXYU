import { getTranslations } from 'next-intl/server';

/** DEMO BUILD: thin strip telling visitors that this is a showcase, not a live shop. */
export async function DemoNotice() {
  const t = await getTranslations('demo');
  return (
    <div className="bg-ink px-4 py-1.5 text-center text-xs text-white" role="note">
      {t('notice')}
    </div>
  );
}
