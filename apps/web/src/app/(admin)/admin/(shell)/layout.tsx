import { requireAdmin } from '@/lib/admin/session';
import { AdminShell } from '@/components/admin/shell';

/** Authenticated admin area: sidebar, topbar, keyboard shortcuts. */
export default async function AdminShellLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  return <AdminShell session={session}>{children}</AdminShell>;
}
