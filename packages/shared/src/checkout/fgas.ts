/**
 * F-gas (Regulation (EU) 2024/573): pre-charged split systems and heat pumps may be sold to an
 * end user only with proof that a certified person/company installs them. The checkout enforces
 * one of three choices; this module holds the shared rules.
 */
export const INSTALL_CHOICES = [
  'OUR_INSTALLATION',
  'OWN_CERTIFIED_INSTALLER',
  'CERTIFIED_BUSINESS',
] as const;
export type InstallChoiceValue = (typeof INSTALL_CHOICES)[number];

/**
 * Slovak F-gas certificate numbers (issued by SZ CHKT / MZP SR) look like "SZ CHKT 0123/2021",
 * "0123/2021" or, for company certificates, "SK-CERT-000123". Accept letters, digits, space, '/', '-';
 * 4-40 characters; must contain at least 3 digits.
 */
export const INSTALLER_CERT_PATTERN =
  /^(?=(?:.*\d){3,})[A-Za-z0-9][A-Za-z0-9 /-]{2,38}[A-Za-z0-9]$/;

export function isValidInstallerCertNumber(value: string): boolean {
  return INSTALLER_CERT_PATTERN.test(value.trim());
}

export function normalizeInstallerCertNumber(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toUpperCase();
}
