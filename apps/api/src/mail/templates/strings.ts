/**
 * Transactional e-mail copy in sk / en / de / uk. Kept as plain objects (not next-intl) because the api
 * service renders them; the tone matches the storefront: calm, concrete, no filler.
 */
export type MailLocale = 'sk' | 'en' | 'de' | 'uk';

export interface MailStrings {
  greeting: (name: string) => string;
  orderCreated: {
    subject: (n: string) => string;
    title: string;
    body: string;
    nextOnline: string;
    nextBank: string;
    nextCod: string;
  };
  paymentConfirmed: { subject: (n: string) => string; title: string; body: string };
  shipped: { subject: (n: string) => string; title: string; body: string; tracking: string };
  bank: {
    title: string;
    amount: string;
    iban: string;
    variableSymbol: string;
    dueAt: string;
    holder: string;
    note: string;
    qrLater: string;
  };
  install: {
    OUR_INSTALLATION: string;
    OWN_CERTIFIED_INSTALLER: (cert: string) => string;
    CERTIFIED_BUSINESS: string;
  };
  items: string;
  shipping: string;
  paymentFee: string;
  vat: (rate: string) => string;
  total: string;
  withVat: string;
  recyclingOfWhich: string;
  discount: (code: string) => string;
  deliveryAddress: string;
  questions: string;
  /** Invoice (payment confirmation): attached + link. */
  invoice: { attached: (n: string) => string; link: string };
  /** Durable-medium documents with the order confirmation + withdrawal instruction (§ 6 z. 108/2024). */
  documents: { attached: string; terms: string; withdrawal: string; withdrawalInstruction: string };
  footer: string;
  orderLink: string;
  withdrawal: string;
}

export const MAIL: Record<MailLocale, MailStrings> = {
  sk: {
    greeting: (name) => `Dobrý deň, ${name},`,
    orderCreated: {
      subject: (n) => `Objednávka ${n} prijatá`,
      title: 'Ďakujeme za objednávku',
      body: 'Vašu objednávku sme prijali. Nižšie nájdete jej zhrnutie a ďalší postup.',
      nextOnline:
        'Platbu kartou spracúvame. Potvrdenie o zaplatení vám pošleme hneď, ako banka platbu potvrdí.',
      nextBank:
        'Objednávku odošleme po pripísaní platby na náš účet. Údaje na úhradu sú nižšie; ako variabilný symbol uveďte číslo objednávky bez pomlčky.',
      nextCod:
        'Zaplatíte pri prevzatí kuriérovi (v hotovosti alebo kartou). Objednávku pripravujeme na expedíciu.',
    },
    paymentConfirmed: {
      subject: (n) => `Platba za objednávku ${n} prijatá`,
      title: 'Platbu sme prijali',
      body: 'Ďakujeme, platba je pripísaná. Objednávku pripravujeme na expedíciu; o odoslaní vám pošleme e-mail so sledovacím číslom. Ak ste si objednali montáž, do 2 pracovných dní vám zavoláme kvôli termínu.',
    },
    shipped: {
      subject: (n) => `Objednávka ${n} odoslaná`,
      title: 'Objednávku sme odoslali',
      body: 'Zásielka je na ceste. Kuriér vás bude kontaktovať pred doručením.',
      tracking: 'Sledovanie zásielky',
    },
    bank: {
      title: 'Údaje na úhradu',
      amount: 'Suma',
      iban: 'IBAN',
      variableSymbol: 'Variabilný symbol',
      dueAt: 'Splatnosť',
      holder: 'Príjemca',
      note: 'Správa pre príjemcu',
      qrLater:
        'Platbu zadajte v internetbankingu podľa údajov vyššie (IBAN, suma a variabilný symbol).',
    },
    install: {
      OUR_INSTALLATION:
        'Montáž: vykoná náš certifikovaný tím. Termín dohodneme telefonicky do 2 pracovných dní.',
      OWN_CERTIFIED_INSTALLER: (cert) =>
        `Montáž: vlastný certifikovaný technik (číslo certifikátu ${cert}). Zariadenie predplnené chladivom smie uviesť do prevádzky len držiteľ certifikátu na F-plyny.`,
      CERTIFIED_BUSINESS: 'Montáž: kupujúci potvrdil, že je certifikovaná firma na F-plyny.',
    },
    items: 'Položky',
    shipping: 'Doprava',
    paymentFee: 'Poplatok za platbu',
    vat: (rate) => `DPH ${rate}`,
    total: 'Spolu',
    withVat: 's DPH',
    recyclingOfWhich: 'z toho recyklačný poplatok',
    discount: (code) => (code ? `Zľava (${code})` : 'Zľava'),
    deliveryAddress: 'Doručovacia adresa',
    questions: 'Otázky? Zavolajte nám Po–Pi 8:00–17:00 alebo odpovedzte na tento e-mail.',
    invoice: {
      attached: (n) => `Faktúra č. ${n} (daňový doklad) je v prílohe tohto e-mailu.`,
      link: 'Stiahnuť faktúru (PDF)',
    },
    documents: {
      attached:
        'V prílohe nájdete obchodné podmienky a vzorový formulár na odstúpenie od zmluvy (PDF) – potvrdenie o uzavretí zmluvy na trvanlivom nosiči.',
      terms: 'Obchodné podmienky',
      withdrawal: 'Poučenie o odstúpení od zmluvy',
      withdrawalInstruction:
        'Poučenie o odstúpení: ako spotrebiteľ máte právo odstúpiť od zmluvy do 14 dní odo dňa prevzatia tovaru bez uvedenia dôvodu. Stačí nám v tejto lehote poslať jednoznačné vyhlásenie (e-mailom alebo poštou), môžete použiť priložený formulár. Tovar vráťte do 14 dní od odstúpenia; náklady na vrátenie znášate vy. Pri službe montáže, ktorá sa začala s vaším výslovným súhlasom, právo na odstúpenie zaniká po jej úplnom poskytnutí.',
    },
    footer:
      'Právo odstúpiť od zmluvy do 14 dní bez udania dôvodu; pri službe montáže, ktorá sa začala s vaším výslovným súhlasom, právo na odstúpenie zaniká po jej úplnom poskytnutí.',
    orderLink: 'Zobraziť objednávku',
    withdrawal:
      'Formulár na odstúpenie od zmluvy nájdete na našej stránke v sekcii Odstúpenie od zmluvy.',
  },
  en: {
    greeting: (name) => `Hello ${name},`,
    orderCreated: {
      subject: (n) => `Order ${n} received`,
      title: 'Thank you for your order',
      body: 'We have received your order. Below you find the summary and what happens next.',
      nextOnline:
        'Your card payment is being processed. We will send a payment confirmation as soon as the bank confirms it.',
      nextBank:
        'We dispatch the order once the payment arrives on our account. Payment details are below; use the order number without the dash as the variable symbol.',
      nextCod:
        'You pay the courier on delivery (cash or card). We are preparing the order for dispatch.',
    },
    paymentConfirmed: {
      subject: (n) => `Payment for order ${n} received`,
      title: 'Payment received',
      body: 'Thank you, the payment has arrived. We are preparing the order for dispatch and will e-mail the tracking number. If you ordered installation, we call within 2 working days to agree the date.',
    },
    shipped: {
      subject: (n) => `Order ${n} shipped`,
      title: 'Your order has shipped',
      body: 'The parcel is on its way. The courier will contact you before delivery.',
      tracking: 'Track shipment',
    },
    bank: {
      title: 'Payment details',
      amount: 'Amount',
      iban: 'IBAN',
      variableSymbol: 'Variable symbol',
      dueAt: 'Due date',
      holder: 'Beneficiary',
      note: 'Message for the beneficiary',
      qrLater:
        'Enter the payment in your online banking using the details above (IBAN, amount and variable symbol).',
    },
    install: {
      OUR_INSTALLATION:
        'Installation: by our certified team. We agree the date by phone within 2 working days.',
      OWN_CERTIFIED_INSTALLER: (cert) =>
        `Installation: your own certified technician (certificate no. ${cert}). Pre-charged equipment may only be commissioned by an F-gas certificate holder.`,
      CERTIFIED_BUSINESS: 'Installation: the buyer confirmed being an F-gas certified company.',
    },
    items: 'Items',
    shipping: 'Shipping',
    paymentFee: 'Payment fee',
    vat: (rate) => `VAT ${rate}`,
    total: 'Total',
    withVat: 'incl. VAT',
    recyclingOfWhich: 'of which recycling fee',
    discount: (code) => (code ? `Discount (${code})` : 'Discount'),
    deliveryAddress: 'Delivery address',
    questions: 'Questions? Call us Mon–Fri 8:00–17:00 or reply to this e-mail.',
    invoice: {
      attached: (n) => `Invoice no. ${n} (tax document) is attached to this e-mail.`,
      link: 'Download invoice (PDF)',
    },
    documents: {
      attached:
        'Attached you will find our terms and conditions and the model withdrawal form (PDF) – the confirmation of the contract on a durable medium.',
      terms: 'Terms and conditions',
      withdrawal: 'Withdrawal information',
      withdrawalInstruction:
        'Withdrawal information: as a consumer you may withdraw from the contract within 14 days of receiving the goods without giving a reason. Send us an unequivocal statement within that period (by e-mail or post); you may use the attached form. Return the goods within 14 days of withdrawing; you bear the cost of return. For an installation service begun with your express consent, the right of withdrawal lapses once the service is fully performed.',
    },
    footer:
      'You may withdraw from the contract within 14 days without giving a reason; for an installation service begun with your express consent, the right of withdrawal lapses once the service is fully performed.',
    orderLink: 'View order',
    withdrawal: 'The withdrawal form is available on our website under Withdrawal from contract.',
  },
  de: {
    greeting: (name) => `Guten Tag ${name},`,
    orderCreated: {
      subject: (n) => `Bestellung ${n} eingegangen`,
      title: 'Vielen Dank für Ihre Bestellung',
      body: 'Wir haben Ihre Bestellung erhalten. Unten finden Sie die Zusammenfassung und die nächsten Schritte.',
      nextOnline:
        'Ihre Kartenzahlung wird verarbeitet. Die Zahlungsbestätigung senden wir, sobald die Bank die Zahlung bestätigt.',
      nextBank:
        'Wir versenden die Bestellung nach Zahlungseingang auf unserem Konto. Die Zahlungsdaten stehen unten; als Variables Symbol geben Sie die Bestellnummer ohne Bindestrich an.',
      nextCod:
        'Sie zahlen bei Lieferung an den Kurier (bar oder mit Karte). Wir bereiten die Bestellung für den Versand vor.',
    },
    paymentConfirmed: {
      subject: (n) => `Zahlung für Bestellung ${n} eingegangen`,
      title: 'Zahlung eingegangen',
      body: 'Vielen Dank, die Zahlung ist eingegangen. Wir bereiten die Bestellung für den Versand vor und senden Ihnen die Sendungsnummer per E-Mail. Falls Sie eine Montage bestellt haben, rufen wir Sie innerhalb von 2 Werktagen wegen des Termins an.',
    },
    shipped: {
      subject: (n) => `Bestellung ${n} versandt`,
      title: 'Ihre Bestellung wurde versandt',
      body: 'Das Paket ist unterwegs. Der Kurier meldet sich vor der Zustellung.',
      tracking: 'Sendung verfolgen',
    },
    bank: {
      title: 'Zahlungsdaten',
      amount: 'Betrag',
      iban: 'IBAN',
      variableSymbol: 'Variables Symbol',
      dueAt: 'Fällig am',
      holder: 'Empfänger',
      note: 'Verwendungszweck',
      qrLater:
        'Geben Sie die Zahlung im Online-Banking mit den obigen Angaben ein (IBAN, Betrag und Variabelsymbol).',
    },
    install: {
      OUR_INSTALLATION:
        'Montage: durch unser zertifiziertes Team. Den Termin vereinbaren wir telefonisch innerhalb von 2 Werktagen.',
      OWN_CERTIFIED_INSTALLER: (cert) =>
        `Montage: eigener zertifizierter Techniker (Zertifikat Nr. ${cert}). Vorbefüllte Geräte darf nur ein Inhaber eines F-Gas-Zertifikats in Betrieb nehmen.`,
      CERTIFIED_BUSINESS:
        'Montage: Der Käufer hat bestätigt, ein F-Gas-zertifizierter Betrieb zu sein.',
    },
    items: 'Positionen',
    shipping: 'Versand',
    paymentFee: 'Zahlungsgebühr',
    vat: (rate) => `MwSt. ${rate}`,
    total: 'Gesamt',
    withVat: 'inkl. MwSt.',
    recyclingOfWhich: 'davon Recyclingbeitrag',
    discount: (code) => (code ? `Rabatt (${code})` : 'Rabatt'),
    deliveryAddress: 'Lieferadresse',
    questions: 'Fragen? Rufen Sie uns Mo–Fr 8:00–17:00 an oder antworten Sie auf diese E-Mail.',
    invoice: {
      attached: (n) => `Die Rechnung Nr. ${n} (Steuerbeleg) finden Sie im Anhang dieser E-Mail.`,
      link: 'Rechnung herunterladen (PDF)',
    },
    documents: {
      attached:
        'Im Anhang finden Sie unsere AGB und das Muster-Widerrufsformular (PDF) – die Vertragsbestätigung auf einem dauerhaften Datenträger.',
      terms: 'AGB',
      withdrawal: 'Widerrufsbelehrung',
      withdrawalInstruction:
        'Widerrufsbelehrung: Als Verbraucher können Sie den Vertrag innerhalb von 14 Tagen ab Erhalt der Ware ohne Angabe von Gründen widerrufen. Senden Sie uns innerhalb dieser Frist eine eindeutige Erklärung (per E-Mail oder Post); Sie können das beigefügte Formular verwenden. Senden Sie die Ware innerhalb von 14 Tagen nach dem Widerruf zurück; die Rücksendekosten tragen Sie. Bei einer Montageleistung, die mit Ihrer ausdrücklichen Zustimmung begonnen hat, erlischt das Widerrufsrecht nach vollständiger Erbringung.',
    },
    footer:
      'Sie können den Vertrag innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen; bei einer mit Ihrer ausdrücklichen Zustimmung begonnenen Montageleistung erlischt das Widerrufsrecht nach vollständiger Erbringung.',
    orderLink: 'Bestellung ansehen',
    withdrawal: 'Das Widerrufsformular finden Sie auf unserer Website unter Widerrufsrecht.',
  },
  uk: {
    greeting: (name) => `Доброго дня, ${name},`,
    orderCreated: {
      subject: (n) => `Замовлення ${n} прийнято`,
      title: 'Дякуємо за замовлення',
      body: 'Ми прийняли ваше замовлення. Нижче наведено його підсумок і подальші кроки.',
      nextOnline:
        'Оплату карткою опрацьовуємо. Підтвердження надішлемо, щойно банк підтвердить платіж.',
      nextBank:
        'Замовлення відправимо після зарахування платежу на наш рахунок. Реквізити наведено нижче; як змінний символ вкажіть номер замовлення без дефіса.',
      nextCod:
        "Ви заплатите кур’єру при отриманні (готівкою або карткою). Замовлення готуємо до відправлення.",
    },
    paymentConfirmed: {
      subject: (n) => `Оплату замовлення ${n} отримано`,
      title: 'Оплату отримано',
      body: 'Дякуємо, платіж зараховано. Замовлення готуємо до відправлення; про відправлення надішлемо лист із номером для відстеження. Якщо ви замовили монтаж, протягом 2 робочих днів зателефонуємо щодо терміну.',
    },
    shipped: {
      subject: (n) => `Замовлення ${n} відправлено`,
      title: 'Замовлення відправлено',
      body: "Посилка в дорозі. Кур’єр зв’яжеться з вами перед доставкою.",
      tracking: 'Відстеження посилки',
    },
    bank: {
      title: 'Реквізити для оплати',
      amount: 'Сума',
      iban: 'IBAN',
      variableSymbol: 'Змінний символ',
      dueAt: 'Термін оплати',
      holder: 'Отримувач',
      note: 'Призначення платежу',
      qrLater:
        'Здійсніть платіж в інтернет-банкінгу за наведеними вище даними (IBAN, сума та змінний символ).',
    },
    install: {
      OUR_INSTALLATION:
        'Монтаж: виконає наша сертифікована бригада. Термін узгодимо телефоном протягом 2 робочих днів.',
      OWN_CERTIFIED_INSTALLER: (cert) =>
        `Монтаж: власний сертифікований технік (номер сертифіката ${cert}). Пристрій, заправлений холодоагентом, може ввести в експлуатацію лише власник сертифіката на F-гази.`,
      CERTIFIED_BUSINESS: 'Монтаж: покупець підтвердив, що є сертифікованою компанією на F-гази.',
    },
    items: 'Товари',
    shipping: 'Доставка',
    paymentFee: 'Комісія за оплату',
    vat: (rate) => `ПДВ ${rate}`,
    total: 'Разом',
    withVat: 'з ПДВ',
    recyclingOfWhich: 'з них утилізаційний збір',
    discount: (code) => (code ? `Знижка (${code})` : 'Знижка'),
    deliveryAddress: 'Адреса доставки',
    questions: 'Питання? Телефонуйте Пн–Пт 8:00–17:00 або відповідайте на цей лист.',
    invoice: {
      attached: (n) => `Рахунок-фактуру № ${n} (податковий документ) додано до цього листа.`,
      link: 'Завантажити рахунок (PDF)',
    },
    documents: {
      attached:
        'У додатку ви знайдете умови використання та зразок форми відмови від договору (PDF) — підтвердження укладення договору на довговічному носії.',
      terms: 'Умови використання',
      withdrawal: 'Інформація про відмову від договору',
      withdrawalInstruction:
        "Інформація про відмову: як споживач ви маєте право відмовитися від договору протягом 14 днів з дня отримання товару без пояснення причин. Достатньо надіслати нам у цей строк однозначну заяву (e-mail'ом або поштою), можна скористатися доданою формою. Товар поверніть протягом 14 днів після відмови; витрати на повернення несете ви. Щодо послуги монтажу, розпочатої з вашої прямої згоди, право на відмову припиняється після її повного надання.",
    },
    footer:
      'Право відмовитися від договору протягом 14 днів без пояснення причин; щодо послуги монтажу, розпочатої з вашої прямої згоди, право на відмову припиняється після її повного надання.',
    orderLink: 'Переглянути замовлення',
    withdrawal:
      'Форму відмови від договору ви знайдете на нашому сайті в розділі «Відмова від договору».',
  },
};
