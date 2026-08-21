import Link from 'next/link';

export default function ForbiddenPage() {
  return (
    <main className="mx-auto max-w-md px-6 py-24">
      <p className="eyebrow">403</p>
      <h1 className="mt-2">У вас нет прав на этот раздел</h1>
      <p className="mt-3 text-steel">
        Ваша роль не разрешает это действие. Если оно вам нужно, попросите владельца аккаунта изменить роль.
      </p>
      <Link href="/admin" className="mt-6 inline-block font-semibold">
        Вернуться к обзору
      </Link>
    </main>
  );
}
