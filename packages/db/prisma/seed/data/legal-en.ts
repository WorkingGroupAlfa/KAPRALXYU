/**
 * English legal texts — informative translation of the Slovak originals (the Slovak wording prevails).
 * REVIEW: native check — and legal check for cross-border consumers.
 */
import type { LegalTexts } from './legal.js';

const review = '<!-- REVIEW: native check -->\n';

export const legalEn: LegalTexts = {
  terms: {
    title: 'Terms and Conditions',
    slug: 'terms-and-conditions',
    excerpt:
      'General terms and conditions of the {{legalName}} online shop for the sale of goods and installation services.',
    metaTitle: 'Terms and Conditions',
    metaDescription:
      'General terms and conditions of {{legalName}}: ordering, prices, delivery, installation, payment, liability for defects, withdrawal and dispute resolution.',
    bodyHtml:
      review +
      `
<p class="lead">These general terms and conditions ("Terms") govern the rights and obligations of the seller and the buyer when purchasing goods and ordering services through the online shop operated on this domain (the "shop"). The contract is concluded in Slovak; this English version is provided for information and the Slovak wording prevails in case of conflict.</p>

<h2 id="seller">1. Seller</h2>
<p><strong>{{legalName}}</strong>, registered office {{address}}, Company ID (IČO) {{ico}}, Tax ID (DIČ) {{dic}}, VAT ID {{icDph}}, registered in {{registry}} (the "seller", "we").<br>E-mail: <a href="mailto:{{email}}">{{email}}</a> · Phone: {{phone}} · Office hours: Monday – Friday 8:00 – 17:00.</p>
<p>Supervisory authority: {{supervisor}}.</p>

<h2 id="definitions">2. Definitions</h2>
<ul>
<li><strong>Consumer</strong> — a natural person who, when concluding the contract, is not acting within their trade, business, employment or profession (Act No. 108/2024 Coll. on consumer protection).</li>
<li><strong>Business customer</strong> — a buyer who provides a company ID or VAT ID in the order; provisions reserved to consumers (in particular the 14-day right of withdrawal without reason) do not apply to them.</li>
<li><strong>Goods</strong> — air conditioners, heat pumps, heating appliances, ventilation units, water heaters and accessories offered in the shop.</li>
<li><strong>Service</strong> — installation, commissioning, servicing and related work ordered together with goods or separately.</li>
</ul>

<h2 id="order">3. Order and conclusion of the contract</h2>
<ol>
<li>The presentation of goods in the shop is an invitation to submit an offer. The buyer places an order by adding goods to the cart, filling in the details and pressing <em>Order with an obligation to pay</em>.</li>
<li>Before sending the order the buyer can check and change all data. By sending the order the buyer confirms having read these Terms, the information on the right of withdrawal and the privacy policy.</li>
<li>We confirm receipt by an automatic e-mail with the order number; the contract is concluded on delivery of this confirmation. For made-to-order goods or installation we may first verify availability and technical conditions; in that case the contract is concluded only by our express confirmation.</li>
<li>The wording of the contract (order + Terms) is archived and sent to the buyer by e-mail.</li>
</ol>

<h2 id="prices">4. Prices and discounts</h2>
<ol>
<li>All prices are in euro including VAT at the rate applicable at the time of the order (standard Slovak rate 23 %). Business customers may switch the display to prices without VAT; the price shown in the cart and in the order confirmation is decisive.</li>
<li>The price of goods does not include shipping, installation or the recycling fee unless shown separately in the cart. The recycling fee (WEEE contribution) is shown as a separate line.</li>
<li>When announcing a discount we also state the lowest price at which the goods were sold during the 30 days before the discount.</li>
<li>An obviously erroneous price (e.g. an order of magnitude below the usual price) does not oblige us to sell at that price; we inform the buyer without delay and allow the order to be cancelled.</li>
</ol>

<h2 id="payment">5. Payment</h2>
<ul>
<li><strong>Card online</strong> (Visa, Mastercard, Apple Pay, Google Pay) — processed by the payment gateway provider; we never see card data.</li>
<li><strong>Bank transfer</strong> against a proforma invoice with a variable symbol; goods are reserved for 30 minutes after ordering and then until the payment is credited (usually 3 business days), after which the order may be cancelled.</li>
<li><strong>Cash on delivery</strong> — for the fee shown in the cart, available up to the maximum order value shown at checkout.</li>
</ul>
<p>The invoice is issued after payment and sent electronically to the e-mail given in the order; the buyer agrees to this.</p>

<h2 id="delivery">6. Delivery</h2>
<ol>
<li>We deliver within the Slovak Republic. Delivery to other EU member states is possible by individual agreement; VAT is then applied according to the rules of the country of destination.</li>
<li>Delivery time is shown for each product and in the cart. Goods in stock are dispatched within 2 business days of payment (cash on delivery: of order confirmation). If we cannot deliver on time we inform the buyer and agree a new date; a consumer may withdraw if the new date is not acceptable.</li>
<li>Shipping methods and prices are listed on <a href="/en/shipping-and-payment">Shipping and payment</a> and in the cart. Outdoor units and items over 30 kg are delivered on a pallet to the first lockable door.</li>
<li>Check the goods on receipt; visible damage of the packaging must be recorded with the carrier and reported to us within 24 hours. The risk of damage passes to the buyer on receipt.</li>
</ol>

<h2 id="installation">7. Installation and refrigerants (F-gases)</h2>
<ol>
<li>Split air conditioners and heat pumps are pre-charged with fluorinated greenhouse gases. Under Regulation (EU) 2024/573 they may only be installed by a certified person. When ordering such goods the buyer must therefore choose: (a) installation by us, (b) entering the certificate number of their own installer, or (c) confirming that they are themselves a certified company. Without this choice the order cannot be completed.</li>
<li>Installation is a separate service priced according to the tariff in the cart (basic installation includes the stated pipe length; extra metres, work at height and a condensate pump are charged separately). The date is agreed by phone within 3 business days of payment; we install within the service area shown on the <a href="/en/installation">Installation</a> page.</li>
<li>The buyer provides access to the installation site, an electrical connection meeting the technical requirements and the consent of the property owner (e.g. building manager) to the placement of the outdoor unit. Extra work caused by site conditions is charged after the buyer's approval.</li>
<li>If a consumer requests that the service starts before the end of the withdrawal period and the service is fully performed, the right to withdraw from the service contract lapses. The right to return the goods within 14 days is not affected, except for goods inseparably mixed with other items during installation or where the refrigerant circuit was opened.</li>
</ol>

<h2 id="defects">8. Liability for defects and guarantee</h2>
<ol>
<li>The seller is liable to consumers for defects existing on receipt that become apparent within <strong>two years</strong> of receipt (Civil Code as amended from 1 July 2024). A defect appearing within 12 months is presumed to have existed on receipt unless proven otherwise.</li>
<li>The procedure, time limits and remedies are set out in our <a href="/en/complaints-procedure">Complaints procedure</a>.</li>
<li>Manufacturers offer a commercial guarantee beyond the statutory rights (typically 3–5 years subject to certified installation and product registration). Its terms are stated in the guarantee card or on the product page and never restrict the consumer's statutory rights.</li>
<li>For business customers the Commercial Code applies; defects must be claimed within 12 months unless agreed otherwise.</li>
</ol>

<h2 id="withdrawal">9. Withdrawal from the contract</h2>
<p>A consumer may withdraw from a distance contract without giving a reason within <strong>14 days</strong> of receipt of the goods. Full instructions, exceptions (e.g. custom-made goods, opened refrigerant circuit, fully performed service) and the withdrawal form are on the page <a href="/en/withdrawal-from-contract">Withdrawal from contract</a>.</p>

<h2 id="privacy">10. Personal data</h2>
<p>We process personal data in accordance with Regulation (EU) 2016/679 (GDPR) and Act No. 18/2018 Coll. Details are in the <a href="/en/privacy-policy">Privacy policy</a>.</p>

<h2 id="disputes">11. Alternative dispute resolution</h2>
<p>A consumer may ask us for redress at <a href="mailto:{{email}}">{{email}}</a>. If we reject the request or do not reply within 30 days, the consumer may submit a proposal for alternative dispute resolution to an ADR body under Act No. 391/2015 Coll., in particular the Slovak Trade Inspection (<a href="https://www.soi.sk" rel="noopener">www.soi.sk</a>). See <a href="/en/dispute-resolution">Dispute resolution</a>.</p>

<h2 id="final">12. Final provisions</h2>
<ol>
<li>Matters not covered by these Terms are governed by the law of the Slovak Republic. The choice of law does not deprive a consumer of the protection of the law of the state of their habitual residence.</li>
<li>These Terms are effective from {{updated}}. The version in force on the day the order is sent applies to the buyer and is sent with the confirmation.</li>
<li>Supervisory authority: {{supervisor}}.</li>
</ol>
`,
  },

  privacy: {
    title: 'Privacy Policy',
    slug: 'privacy-policy',
    excerpt:
      'How {{legalName}} processes personal data of customers and visitors: purposes, legal bases, recipients, retention and your rights.',
    metaTitle: 'Privacy Policy',
    metaDescription:
      'Information on the processing of personal data under the GDPR: controller, purposes, legal bases, retention, recipients and data-subject rights, including a request form.',
    bodyHtml:
      review +
      `
<p class="lead">This document explains which personal data we process, why, for how long and what your rights are. Processing follows Regulation (EU) 2016/679 (GDPR) and Slovak Act No. 18/2018 Coll.</p>

<h2 id="controller">1. Controller</h2>
<p><strong>{{legalName}}</strong>, {{address}}, Company ID {{ico}}, e-mail <a href="mailto:{{email}}">{{email}}</a>, phone {{phone}}. We have not appointed a data protection officer as we are not required to; contact us at the e-mail above for any privacy matter.</p>

<h2 id="purposes">2. Purposes, legal bases and retention</h2>
<div class="table-wrap"><table>
<thead><tr><th>Purpose</th><th>Data</th><th>Legal basis</th><th>Retention</th></tr></thead>
<tbody>
<tr><td>Processing the order, delivery and installation</td><td>name, address, e-mail, phone, order details, company IDs for businesses</td><td>performance of a contract (Art. 6(1)(b) GDPR)</td><td>duration of the contract and the liability period, at most 5 years from delivery</td></tr>
<tr><td>Accounting and tax</td><td>invoicing data, payment records</td><td>legal obligation (Art. 6(1)(c); accounting and VAT acts)</td><td>10 years from the end of the accounting year</td></tr>
<tr><td>Complaints and withdrawal</td><td>contact data, order data, description of the defect</td><td>legal obligation and contract</td><td>3 years after settlement</td></tr>
<tr><td>Non-binding enquiry, sizing calculation, installation request</td><td>name, phone, e-mail, room data</td><td>pre-contractual steps at your request (Art. 6(1)(b))</td><td>12 months from the last contact</td></tr>
<tr><td>Back-in-stock notification</td><td>e-mail</td><td>consent (Art. 6(1)(a))</td><td>until the notification is sent or consent withdrawn, at most 12 months</td></tr>
<tr><td>Proof of compliance (reservation, cookie consent, F-gas declaration)</td><td>technical records, policy version, time of decision, IP hash</td><td>legitimate interest (Art. 6(1)(f)) — demonstrability of consent and F-gas compliance</td><td>3 years; F-gas records 5 years</td></tr>
<tr><td>Security and fraud prevention</td><td>IP address, browser data, access logs</td><td>legitimate interest (Art. 6(1)(f))</td><td>90 days</td></tr>
<tr><td>Analytics and marketing (Google Analytics 4, Google Ads)</td><td>cookie identifiers, on-site behaviour</td><td>consent (Art. 6(1)(a) GDPR and the ePrivacy rules)</td><td>see the <a href="/en/cookies">cookie policy</a>, at most 24 months</td></tr>
</tbody></table></div>
<p>Data needed to conclude the contract is a contractual requirement; without it we cannot process the order. Other data is provided voluntarily.</p>

<h2 id="recipients">3. Recipients</h2>
<ul>
<li>carriers and installation technicians (to the extent needed for delivery and installation),</li>
<li>the payment gateway provider (Stripe Payments Europe, Ltd., Ireland) — an independent controller for payment data,</li>
<li>the bank for transfer payments,</li>
<li>hosting, e-mail and IT support providers (processors bound by Art. 28 GDPR contracts),</li>
<li>our accountant and tax adviser,</li>
<li>Google Ireland Ltd. — only if you consent to analytics or marketing cookies,</li>
<li>public authorities where required by law.</li>
</ul>
<p>We do not transfer data outside the EU/EEA except for Google services, where the transfer is covered by the EU-US Data Privacy Framework adequacy decision and standard contractual clauses.</p>

<h2 id="rights">4. Your rights</h2>
<p>You have the right of <strong>access</strong> (Art. 15), <strong>rectification</strong> (Art. 16), <strong>erasure</strong> (Art. 17), <strong>restriction</strong> (Art. 18), <strong>portability</strong> (Art. 20), the right to <strong>object</strong> to processing based on legitimate interest (Art. 21) and the right to <strong>withdraw consent</strong> at any time without affecting prior processing. We answer within one month; for complex requests this may be extended by two further months, of which we will inform you.</p>
<p>You may lodge a complaint with the supervisory authority: <strong>Office for Personal Data Protection of the Slovak Republic</strong>, Hraničná 12, 820 07 Bratislava 27, <a href="https://dataprotection.gov.sk" rel="noopener">dataprotection.gov.sk</a>.</p>

<h3 id="request">Exercise your rights online</h3>
<p>Send your request to <a href="mailto:{{email}}">{{email}}</a> or use this form. We may ask for additional information to verify your identity (e.g. an order number).</p>
<!-- slot:dataRequestForm -->

<h2 id="cookies">5. Cookies and similar technologies</h2>
<p>We use our own consent tool. Necessary cookies work without consent; analytics and marketing cookies only after your decision in the cookie banner. The full list with purpose and lifetime is in the <a href="/en/cookies">Cookie policy</a>, where you can change your decision at any time.</p>

<h2 id="automated">6. Automated decision-making and profiling</h2>
<p>We do not carry out automated decision-making with legal effects. Product recommendations (e.g. the sizing calculator) are based solely on the data you enter and are informational.</p>

<h2 id="changes">7. Changes to this document</h2>
<p>Version {{policyVersion}}, effective from {{updated}}. We announce material changes on the website and re-request cookie consent where the change concerns it.</p>
`,
  },

  complaints: {
    title: 'Complaints Procedure',
    slug: 'complaints-procedure',
    excerpt:
      'How to claim a defect of goods or installation, the time limits and how we handle the claim.',
    metaTitle: 'Complaints Procedure',
    metaDescription:
      'Complaints procedure of {{legalName}}: liability for defects for 2 years, how to make a claim, the 30-day limit, repair, replacement, refund and installation claims.',
    bodyHtml:
      review +
      `
<p class="lead">This procedure governs the exercise of rights arising from defective goods and services purchased from {{legalName}} (the "seller"). It follows the Slovak Civil Code as amended from 1 July 2024 and Act No. 108/2024 Coll. on consumer protection.</p>

<h2 id="scope">1. What we are liable for</h2>
<ol>
<li>We are liable for the goods having, at the time of delivery, the agreed characteristics (quantity, quality, functionality, compatibility, accessories and instructions) and the characteristics usual for goods of the same kind that the buyer may reasonably expect, including the manufacturer's public statements (energy label, product fiche).</li>
<li>Where we install the goods we are also liable for defects caused by incorrect installation performed by us or under our responsibility.</li>
<li>We are not liable for defects caused by normal wear, mechanical damage, operation contrary to the manual, neglected maintenance (e.g. uncleaned filters), interference with the refrigerant circuit by an unauthorised person, an unsuitable electrical installation or force majeure.</li>
</ol>

<h2 id="limits">2. Time limits</h2>
<ol>
<li>A consumer may claim a defect that appears within <strong>2 years</strong> of receipt of the goods (at least 1 year may be agreed for used goods).</li>
<li>A defect appearing within 12 months of receipt is presumed to have existed on receipt unless we prove otherwise or the nature of the goods or defect excludes it.</li>
<li>Defects must be claimed without undue delay after discovery and no later than the end of the period above. The time between the claim and the remedy is not counted.</li>
<li>Business customers claim defects under the Commercial Code — within 12 months of delivery unless agreed otherwise.</li>
</ol>

<h2 id="how">3. How to make a claim</h2>
<ol>
<li>By e-mail to <a href="mailto:{{email}}">{{email}}</a>, by phone on {{phone}} or in writing to {{address}}. State the order or invoice number, describe the defect and when it occurs, and attach photos or video if possible.</li>
<li>For equipment installed by us we first perform on-site diagnostics; for accessories and small appliances we arrange transport to the service centre at our expense if the claim is justified.</li>
<li>We confirm receipt of the claim in writing (e-mail) with the date and the requested remedy.</li>
</ol>

<h2 id="remedies">4. Remedies and time limit</h2>
<ol>
<li>The consumer may first require <strong>repair or replacement</strong>; we may choose the other remedy if the requested one is impossible or disproportionately costly. Repair or replacement is carried out within a reasonable time, free of charge and without significant inconvenience (including removal and re-installation).</li>
<li>The consumer is entitled to a <strong>price reduction or withdrawal</strong> if we fail or refuse to remedy the defect, if it recurs, if it is a material breach or if it is evident that we will not remedy it within a reasonable time.</li>
<li>We settle the claim within <strong>30 days</strong> of its submission and issue a written confirmation. If we reject the claim we state the reasons; the consumer may turn to an ADR body (see <a href="/en/dispute-resolution">Dispute resolution</a>).</li>
<li>On withdrawal we refund by the same means of payment within 14 days of receiving the returned goods or proof of their dispatch.</li>
</ol>

<h2 id="installation">5. Installation claims</h2>
<p>Installation defects (circuit leaks, noise caused by mounting, incorrect condensate drainage etc.) are claimed the same way. A service visit for a justified claim is free; if the cause proves to be neither the installation nor the appliance (e.g. power outage, dirty filters) we charge the visit according to the price list communicated in advance.</p>

<h2 id="commercial">6. Manufacturer's commercial guarantee</h2>
<p>The manufacturer's commercial guarantee (typically 3–5 years, subject to certified installation and product registration) is a voluntary commitment beyond the law; its terms are in the guarantee card. It does not limit the consumer's statutory rights against the seller.</p>

<p><em>Effective from {{updated}}.</em></p>
`,
  },

  shipping: {
    title: 'Shipping and Payment',
    slug: 'shipping-and-payment',
    excerpt:
      'Shipping methods and prices, delivery times, receiving pallet goods and available payment methods.',
    metaTitle: 'Shipping and Payment',
    metaDescription:
      'Delivery of air conditioners and heat pumps across Slovakia: courier, pallet, pickup and delivery with installation. Pay by card, bank transfer or cash on delivery.',
    bodyHtml:
      review +
      `
<p class="lead">Shipping is priced by weight and delivery method; the exact amount is shown in the cart before you order. Current tariffs:</p>
<!-- slot:shippingTable -->

<h2 id="times">Delivery times</h2>
<ul>
<li><strong>In stock</strong> — dispatched within 2 business days of payment (cash on delivery: of order confirmation), courier delivery usually the next business day.</li>
<li><strong>To order</strong> — the indicative lead time in days is shown on the product and in the cart; we e-mail you once the supplier confirms the date.</li>
<li><strong>Delivery with installation</strong> — the installation team brings the goods on the installation day; the date is agreed by phone within 3 business days of payment.</li>
</ul>

<h2 id="pallet">Receiving pallet goods</h2>
<p>Outdoor units and items over 30 kg are shipped on a pallet. The courier unloads to the first lockable door (not upstairs). Check the packaging on receipt; record any damage with the carrier and report it to us within 24 hours at <a href="mailto:{{email}}">{{email}}</a> — otherwise a later transport-damage claim may not be accepted.</p>

<h2 id="payment">Payment methods</h2>
<ul>
<li><strong>Card online</strong> — Visa, Mastercard, Apple Pay, Google Pay through a secure payment gateway; no fee.</li>
<li><strong>Bank transfer</strong> — you receive a proforma invoice with IBAN, variable symbol and QR code; goods are reserved until payment is credited (usually 3 business days).</li>
<li><strong>Cash on delivery</strong> — fee {{codFee}}, available up to an order value of {{codMax}}; pay the courier by card or cash.</li>
</ul>
<p>All prices include VAT. Invoices are sent electronically. Where a recycling fee applies it is shown separately next to the price and on the invoice.</p>
`,
  },

  withdrawal: {
    title: 'Withdrawal from the Contract',
    slug: 'withdrawal-from-contract',
    excerpt:
      'Information on the consumer’s 14-day right of withdrawal, exceptions and the withdrawal form (also downloadable as PDF).',
    metaTitle: 'Withdrawal within 14 days',
    metaDescription:
      'Instructions on the consumer’s right to withdraw from a distance contract: 14-day period, return procedure, refund, exceptions and a downloadable form.',
    bodyHtml:
      review +
      `
<h2 id="right">1. Right of withdrawal</h2>
<p>As a consumer you have the right to withdraw from a distance contract <strong>without giving any reason within 14 days</strong>. The period expires 14 days after the day on which you, or a third party other than the carrier indicated by you, acquire physical possession of the goods; for goods delivered separately, of the last item. For a service contract (e.g. separately ordered installation) the period runs from the conclusion of the contract.</p>
<p>To exercise the right, inform us by an unequivocal statement (letter to {{address}} or e-mail to <a href="mailto:{{email}}">{{email}}</a>). You may use the form below, but it is not obligatory. The deadline is met if you send the notice on the last day. We confirm receipt of your withdrawal by e-mail without delay.</p>

<h2 id="effects">2. Effects of withdrawal</h2>
<p>We reimburse all payments received from you, including delivery costs (except supplementary costs resulting from your choice of a delivery type other than the least expensive standard delivery), without undue delay and no later than 14 days from the day we receive your notice. We use the same means of payment as you used unless expressly agreed otherwise; you incur no fees. We may withhold reimbursement until we have received the goods back or you have supplied evidence of having sent them, whichever is earlier.</p>
<p>Send back or hand over the goods to {{address}} no later than 14 days from the day you notified us. You bear the direct cost of returning the goods; for pallet goods (outdoor units, heat pumps) that cannot be returned by post we estimate 40 – 120 € depending on weight and distance. On request we arrange the transport at the same price.</p>
<p>You are only liable for any diminished value of the goods resulting from handling other than what is necessary to establish their nature, characteristics and functioning (e.g. running a split air conditioner with the refrigerant circuit opened).</p>

<h2 id="exceptions">3. When withdrawal is not possible</h2>
<ul>
<li>a service (installation) fully performed with your express consent before the end of the period and with your acknowledgement that the right is lost,</li>
<li>goods made to your specifications or clearly personalised (e.g. cut-to-length pipework, atypical brackets),</li>
<li>goods inseparably mixed with other items after delivery (e.g. built-in pipework),</li>
<li>sealed goods not suitable for return for hygiene reasons once unsealed (filters, hygienic ventilation components).</li>
</ul>

<h2 id="form">4. Model withdrawal form</h2>
<p>Complete and return this form only if you wish to withdraw from the contract. You can download it as PDF and print it, or copy the text into an e-mail.</p>
<!-- slot:withdrawalForm -->
`,
  },

  cookies: {
    title: 'Cookie Policy',
    slug: 'cookies',
    excerpt:
      'Which cookies we use, for what purpose, for how long, and how to change your decision.',
    metaTitle: 'Cookie Policy',
    metaDescription:
      'Overview of cookies and similar technologies on this site: name, purpose, provider and lifetime. You can change your consent at any time.',
    bodyHtml:
      review +
      `
<p class="lead">Cookies are small text files stored by your browser when you visit a website. We use them to make the shop work (cart, language, payment) and — only with your consent — for anonymous statistics and ad measurement. We ask for consent first in the cookie banner; until you decide, no analytics or marketing tool is loaded.</p>
<!-- slot:cmpButton -->

<h2 id="categories">Categories</h2>
<ul>
<li><strong>Necessary</strong> — the shop does not work without them; no consent is required (strictly necessary exemption of the ePrivacy rules).</li>
<li><strong>Functional</strong> — extra convenience (e.g. embedded maps). We currently use no third-party cookies in this category.</li>
<li><strong>Analytics</strong> — Google Analytics 4 with IP anonymisation and Consent Mode v2; loaded only after consent.</li>
<li><strong>Marketing</strong> — Google Ads conversion measurement; loaded only after consent.</li>
</ul>

<h2 id="list">List of cookies and storage</h2>
<p>The table is generated directly from the site configuration, so it is always up to date.</p>
<!-- slot:cookieTable -->

<h2 id="change">How to change your decision</h2>
<p>Click <em>Cookie settings</em> in the footer of any page or the button above. Consent is valid for 12 months or until this policy changes (version {{policyVersion}}); the banner then appears again. You can also delete cookies in your browser at any time — necessary cookies are recreated on your next visit.</p>

<h2 id="record">Record of consent</h2>
<p>We store your decision in the <code>karpan_consent</code> cookie and in an internal record (anonymous identifier, categories, policy version, time, one-way hash of the IP address with a daily key). The record serves solely to demonstrate consent under Art. 7(1) GDPR and is kept for 3 years.</p>
`,
  },

  accessibility: {
    title: 'Accessibility Statement',
    slug: 'accessibility-statement',
    excerpt:
      'Commitment of {{legalName}} to web accessibility under WCAG 2.1 AA and EN 301 549, compliance status, known limitations and how to report barriers.',
    metaTitle: 'Accessibility Statement',
    metaDescription:
      'Accessibility statement of the online shop under the European Accessibility Act: WCAG 2.1 AA compliance status, known issues and feedback contact.',
    bodyHtml:
      review +
      `
<p class="lead">{{legalName}} is committed to making this online shop accessible in accordance with Slovak Act No. 351/2022 Coll., transposing Directive (EU) 2019/882 (European Accessibility Act). This statement applies to the website on this domain, including checkout and customer e-mails.</p>

<h2 id="status">Compliance status</h2>
<p>The website is <strong>partially compliant</strong> with the harmonised standard EN 301 549 (v3.2.1), which for web content refers to WCAG 2.1 level AA. The status is based on an internal audit (automated axe-core tests on all key pages with zero critical issues, and a full keyboard and screen-reader walk-through of the purchase flow) carried out on {{updated}}.</p>

<h2 id="measures">What we do for accessibility</h2>
<ul>
<li>the whole purchase, from choosing goods to the order confirmation, can be completed with the keyboard alone with a visible focus indicator;</li>
<li>text contrast is at least 4.5 : 1, controls 3 : 1;</li>
<li>forms have associated labels; error messages explain how to fix the problem and are announced to screen readers;</li>
<li>modal dialogs trap focus, close with Esc and return focus to the trigger;</li>
<li>the site works at 200 % zoom and on mobile devices without horizontal scrolling;</li>
<li>we respect the reduced-motion preference;</li>
<li>no CAPTCHA — bot protection is invisible to the user.</li>
</ul>

<h2 id="limitations">Known limitations</h2>
<ul>
<li>Some manufacturer documents (energy labels, product fiches, PDF manuals) are produced by third parties and may not be fully accessible. On request we provide their content in an accessible form.</li>
<li>The card payment window is provided by an external payment gateway; we monitor its accessibility but cannot change it directly. Bank transfer or cash on delivery are alternatives.</li>
</ul>

<h2 id="feedback">Feedback and contact</h2>
<p>If you encounter a barrier or need information in another format, write to <a href="mailto:{{email}}">{{email}}</a> or call {{phone}} (Monday – Friday 8:00 – 17:00). We reply within 5 business days and remove the barrier as quickly as possible.</p>

<h2 id="enforcement">Enforcement procedure</h2>
<p>If you are not satisfied with our response you may contact the market surveillance authority for accessibility of products and services under Act No. 351/2022 Coll.: {{supervisor}}.</p>

<p><em>This statement was last updated on {{updated}}.</em></p>
`,
  },

  disputes: {
    title: 'Dispute Resolution',
    slug: 'dispute-resolution',
    excerpt:
      'What to do if you are unhappy: request for redress, alternative dispute resolution (ADR) and the competent bodies.',
    metaTitle: 'Dispute Resolution and ADR',
    metaDescription:
      'Consumer information on alternative dispute resolution under Slovak Act No. 391/2015 Coll., ADR bodies and the supervisory authority.',
    bodyHtml:
      review +
      `
<h2 id="redress">1. Tell us first</h2>
<p>If you are unhappy with how your order or claim was handled, write to <a href="mailto:{{email}}">{{email}}</a> or call {{phone}}. We resolve most situations directly and answer requests for redress within 30 days.</p>

<h2 id="adr">2. Alternative dispute resolution (ADR)</h2>
<p>If you consider our answer insufficient or we do not reply within 30 days, as a consumer you may submit a proposal for alternative dispute resolution under Act No. 391/2015 Coll. The competent body is in particular:</p>
<ul>
<li><strong>Slovak Trade Inspection (SOI)</strong>, Central Inspectorate, Department for International Relations and ADR, Bajkalská 21/A, 827 99 Bratislava 27, e-mail <a href="mailto:ars@soi.sk">ars@soi.sk</a>, <a href="https://www.soi.sk" rel="noopener">www.soi.sk</a>,</li>
<li>or another authorised legal person listed in the ADR register kept by the Slovak Ministry of Economy (<a href="https://www.mhsr.sk" rel="noopener">www.mhsr.sk</a>).</li>
</ul>
<p>The proposal may be filed in writing, electronically or orally on record; ADR is free for the consumer (a body may charge at most 5 €). It can be filed within one year of the rejection of the request for redress or the expiry of the reply period.</p>

<h2 id="odr">3. Online dispute resolution</h2>
<p>The European online dispute resolution (ODR) platform was repealed by Regulation (EU) 2024/3228 and has not operated since 20 July 2025. Cross-border disputes with buyers from other EU member states are handled by ADR bodies in cooperation with the European Consumer Centres Network (<a href="https://esc-sr.sk" rel="noopener">European Consumer Centre in Slovakia</a>).</p>

<h2 id="court">4. Court</h2>
<p>ADR does not affect the right to go to court. For consumer disputes the court of the consumer's residence in the Slovak Republic is competent.</p>

<h2 id="authority">5. Supervisory authority</h2>
<p>{{supervisor}}. Data protection supervision: Office for Personal Data Protection of the Slovak Republic, Hraničná 12, 820 07 Bratislava.</p>
`,
  },
};
