import type { AppLocale } from '@karpan/shared';

/**
 * Model withdrawal form (Annex I(B) of Directive 2011/83/EU; Slovak wording per Act No. 108/2024
 * Coll.). Shared by the on-page block and the generated PDF so both always say the same thing.
 */
export interface WithdrawalFormText {
  heading: string;
  hint: string;
  addressee: string;
  statement: string;
  fields: string[]; // fill-in lines
  signature: string;
  date: string;
  footnote: string;
  fileName: string;
}

export const WITHDRAWAL_FORM_TEXT: Record<AppLocale, WithdrawalFormText> = {
  sk: {
    heading: 'Vzorový formulár na odstúpenie od zmluvy',
    hint: '(vyplňte a zašlite tento formulár len v prípade, že si želáte odstúpiť od zmluvy)',
    addressee: 'Komu:',
    statement:
      'Týmto oznamujem/oznamujeme*, že odstupujem/odstupujeme* od zmluvy na tento tovar / od zmluvy o poskytnutí tejto služby*:',
    fields: [
      'Dátum objednania / dátum prijatia*:',
      'Číslo objednávky (nepovinné):',
      'Meno a priezvisko spotrebiteľa/spotrebiteľov*:',
      'Adresa spotrebiteľa/spotrebiteľov*:',
      'IBAN na vrátenie platby (nepovinné, ak sa líši od pôvodného spôsobu platby):',
    ],
    signature:
      'Podpis spotrebiteľa/spotrebiteľov* (iba ak sa tento formulár podáva v listinnej podobe):',
    date: 'Dátum:',
    footnote: '* Nehodiace sa prečiarknite.',
    fileName: 'formular-odstupenie-od-zmluvy.pdf',
  },
  en: {
    heading: 'Model withdrawal form',
    hint: '(complete and return this form only if you wish to withdraw from the contract)',
    addressee: 'To:',
    statement:
      'I/We* hereby give notice that I/We* withdraw from my/our* contract of sale of the following goods / for the provision of the following service*:',
    fields: [
      'Ordered on / received on*:',
      'Order number (optional):',
      'Name of consumer(s):',
      'Address of consumer(s):',
      'IBAN for the refund (optional, if different from the original means of payment):',
    ],
    signature: 'Signature of consumer(s) (only if this form is notified on paper):',
    date: 'Date:',
    footnote: '* Delete as appropriate.',
    fileName: 'withdrawal-form.pdf',
  },
  de: {
    heading: 'Muster-Widerrufsformular',
    hint: '(Wenn Sie den Vertrag widerrufen wollen, füllen Sie bitte dieses Formular aus und senden Sie es zurück.)',
    addressee: 'An:',
    statement:
      'Hiermit widerrufe(n) ich/wir* den von mir/uns* abgeschlossenen Vertrag über den Kauf der folgenden Waren / die Erbringung der folgenden Dienstleistung*:',
    fields: [
      'Bestellt am / erhalten am*:',
      'Bestellnummer (freiwillig):',
      'Name des/der Verbraucher(s):',
      'Anschrift des/der Verbraucher(s):',
      'IBAN für die Rückerstattung (freiwillig, falls abweichend vom ursprünglichen Zahlungsmittel):',
    ],
    signature: 'Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier):',
    date: 'Datum:',
    footnote: '* Unzutreffendes streichen.',
    fileName: 'widerrufsformular.pdf',
  },
  uk: {
    heading: 'Зразок форми відмови від договору',
    hint: '(заповніть і надішліть цю форму лише в разі, якщо бажаєте відмовитися від договору)',
    addressee: 'Кому:',
    statement:
      'Цим повідомляю/повідомляємо*, що відмовляюся/відмовляємося* від договору купівлі цього товару / договору про надання цієї послуги*:',
    fields: [
      'Дата замовлення / дата отримання*:',
      'Номер замовлення (необов’язково):',
      'Ім’я та прізвище споживача/споживачів*:',
      'Адреса споживача/споживачів*:',
      'IBAN для повернення коштів (необов’язково, якщо відрізняється від початкового способу оплати):',
    ],
    signature: 'Підпис споживача/споживачів* (лише якщо форму подано в паперовому вигляді):',
    date: 'Дата:',
    footnote: '* Непотрібне закреслити.',
    fileName: 'forma-vidmovy-vid-dohovoru.pdf',
  },
};
