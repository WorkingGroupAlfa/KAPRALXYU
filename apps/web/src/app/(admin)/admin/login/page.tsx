import type { Metadata } from 'next';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Вход' };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-16">
      <p className="font-display text-2xl font-bold tracking-tight">Karpan</p>
      <span className="temp-axis mt-1 block h-0.5 w-16" aria-hidden="true" />
      <h1 className="mt-8 text-2xl">Вход в админку</h1>
      <p className="mt-2 text-sm text-steel">
        Доступ только для сотрудников. Входы фиксируются в журнале.
      </p>
      <div className="mt-8">
        <LoginForm next={next} />
      </div>
    </main>
  );
}
