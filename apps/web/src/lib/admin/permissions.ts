import type { AdminRole } from '@karpan/db';

/**
 * Role → capability matrix. Server Actions and pages check `can(role, action)`; the nav hides
 * what the role cannot do, but authorisation always happens on the server.
 */
export type AdminAction =
  | 'dashboard.view'
  | 'products.view'
  | 'products.edit' // content, translations, media, documents, seo
  | 'products.price' // price/cost changes
  | 'stock.edit'
  | 'orders.view'
  | 'orders.status'
  | 'orders.payments' // mark paid, refund
  | 'orders.notes'
  | 'leads.view'
  | 'leads.edit'
  | 'content.edit'
  | 'settings.edit'
  | 'compliance.view'
  | 'compliance.edit'
  | 'users.manage';

const ALL: AdminAction[] = [
  'dashboard.view',
  'products.view',
  'products.edit',
  'products.price',
  'stock.edit',
  'orders.view',
  'orders.status',
  'orders.payments',
  'orders.notes',
  'leads.view',
  'leads.edit',
  'content.edit',
  'settings.edit',
  'compliance.view',
  'compliance.edit',
  'users.manage',
];

const MATRIX: Record<AdminRole, ReadonlySet<AdminAction>> = {
  OWNER: new Set(ALL),
  MANAGER: new Set(ALL.filter((a) => a !== 'users.manage' && a !== 'settings.edit')),
  CONTENT: new Set([
    'dashboard.view',
    'products.view',
    'products.edit',
    'content.edit',
    'leads.view',
  ]),
  WAREHOUSE: new Set([
    'dashboard.view',
    'products.view',
    'stock.edit',
    'orders.view',
    'orders.status',
  ]),
  SUPPORT: new Set([
    'dashboard.view',
    'products.view',
    'orders.view',
    'orders.status',
    'orders.notes',
    'leads.view',
    'leads.edit',
    'compliance.view',
  ]),
};

export function can(role: AdminRole, action: AdminAction): boolean {
  return MATRIX[role].has(action);
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  OWNER: 'Владелец',
  MANAGER: 'Менеджер',
  CONTENT: 'Контент',
  WAREHOUSE: 'Склад',
  SUPPORT: 'Поддержка',
};
