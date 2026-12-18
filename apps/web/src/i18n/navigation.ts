import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

export { NavLink as Link } from './nav-link';

export const { redirect, usePathname, useRouter, getPathname, permanentRedirect } =
  createNavigation(routing);
