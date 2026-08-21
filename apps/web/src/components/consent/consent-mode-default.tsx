/**
 * Inline <head> script, rendered on the server, no visitor data:
 *  1. Google Consent Mode v2 defaults — everything denied, ads data redacted — before any tag can load.
 *  2. Marks <html class="cmp-decided"> when a valid consent cookie for the current policy version exists,
 *     so the server-rendered CMP banner is hidden by CSS before first paint (no flash for returning
 *     visitors, immediate banner for new ones without waiting for hydration).
 */
export function ConsentModeDefault({ policyVersion }: { policyVersion: string }) {
  const script =
    'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;' +
    "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'denied',personalization_storage:'denied',security_storage:'granted',wait_for_update:500});" +
    "gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',false);" +
    'try{var m=document.cookie.match(/(?:^|; )karpan_consent=([^;]*)/);if(m){var s=JSON.parse(decodeURIComponent(m[1]));' +
    `if(s&&s.policyVersion===${JSON.stringify(policyVersion)}&&Date.now()-Date.parse(s.decidedAt)<31536e6){document.documentElement.classList.add('cmp-decided');}}}catch(e){}`;
  return <script id="consent-mode-default" dangerouslySetInnerHTML={{ __html: script }} />;
}
