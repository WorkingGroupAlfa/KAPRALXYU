import type { Locale } from '@/i18n/routing';

/**
 * Google reviews and finished installations for the home page. Only real ones belong here: copy
 * reviews word for word from the Google profile and use our own photos. While a list is empty the
 * page shows labelled empty places instead.
 */
export interface GoogleReview {
  author: string;
  /** 1–5, as given on Google. */
  rating: number;
  /** ISO date, e.g. '2026-08-14'. */
  date: string;
  /** Original wording, in the language it was written in. */
  text: string;
  /** Language of `text`, e.g. 'sk'. */
  lang: string;
}

export interface FinishedWork {
  /** File in apps/web/public/works, e.g. '/works/daikin-family-house.webp'. */
  src: string;
  title: Record<Locale, string>;
  /** One sentence about what the photo shows. */
  text: Record<Locale, string>;
  /** CSS object-position, when the centre is not the point of the photo. */
  position?: string;
}

/** Fill in from the Google Business profile; the summary shows once all three are set. */
export const GOOGLE_PROFILE: { url: string; rating: number | null; count: number | null } = {
  url: '',
  rating: null,
  count: null,
};

export const GOOGLE_REVIEWS: GoogleReview[] = [];

/** The first one is shown large, the next four beside it, the rest after a click. */
export const FINISHED_WORKS: FinishedWork[] = [
  {
    src: '/works/daikin-outdoor-garden.webp',
    title: {
      sk: 'Vonkajšia jednotka v záhrade',
      en: 'Outdoor unit in a garden',
      uk: 'Зовнішній блок у саду',
    },
    text: {
      sk: 'Daikin na betónových pätkách s tlmiacimi podložkami a štrkovým lôžkom.',
      en: 'A Daikin unit on concrete blocks with damping feet and a gravel bed.',
      uk: 'Daikin на бетонних опорах із демпферами та гравійною підсипкою.',
    },
  },
  {
    src: '/works/daikin-family-house.webp',
    title: { sk: 'Rodinný dom', en: 'Family house', uk: 'Приватний будинок' },
    text: {
      sk: 'Dve vonkajšie jednotky Daikin: jedna na konzole, druhá na pätkách.',
      en: 'Two Daikin outdoor units: one on a wall bracket, one on blocks.',
      uk: 'Два зовнішні блоки Daikin: один на кронштейні, другий на опорах.',
    },
  },
  {
    src: '/works/clivet-office-building.webp',
    title: { sk: 'Administratívna budova', en: 'Office building', uk: 'Офісна будівля' },
    text: {
      sk: 'Tri vonkajšie jednotky Clivet na nosných konzolách.',
      en: 'Three Clivet outdoor units on load-bearing brackets.',
      uk: 'Три зовнішні блоки Clivet на несучих кронштейнах.',
    },
  },
  {
    src: '/works/daikin-hot-water-tank.webp',
    title: {
      sk: 'Vykurovanie a teplá voda',
      en: 'Heating and hot water',
      uk: 'Опалення та гаряча вода',
    },
    text: {
      sk: 'Nástenná jednotka Daikin, zásobník vody a rozvody do okruhov.',
      en: 'Wall-hung Daikin unit, water tank and piping to the circuits.',
      uk: 'Настінний блок Daikin, бак для води та розведення контурів.',
    },
  },
  {
    src: '/works/daikin-plant-room.webp',
    title: {
      sk: 'Technická miestnosť v pivnici',
      en: 'Plant room in a basement',
      uk: 'Технічне приміщення в підвалі',
    },
    text: {
      sk: 'Jednotka Daikin, zásobník teplej vody a akumulačná nádrž.',
      en: 'Daikin unit, hot water tank and buffer tank.',
      uk: 'Блок Daikin, бак гарячої води та буферна ємність.',
    },
  },
  {
    src: '/works/daikin-utility-room.webp',
    position: '50% 35%',
    title: {
      sk: 'Hotová montáž v interiéri',
      en: 'Finished indoor installation',
      uk: 'Готовий монтаж у приміщенні',
    },
    text: {
      sk: 'Vnútorná jednotka Daikin s izolovanými rozvodmi vedenými do stropu.',
      en: 'Daikin indoor unit with insulated pipes running into the ceiling.',
      uk: 'Внутрішній блок Daikin з ізольованими трубами, заведеними в стелю.',
    },
  },
  {
    src: '/works/aux-monobloc.webp',
    title: {
      sk: 'Pripojenie vonkajšej jednotky',
      en: 'Connecting an outdoor unit',
      uk: 'Підключення зовнішнього блока',
    },
    text: {
      sk: 'AUX s chladivom R290, izolované potrubie vedené cez stenu domu.',
      en: 'AUX unit with R290 refrigerant, insulated pipes led through the wall.',
      uk: 'AUX на холодоагенті R290, ізольовані труби заведено крізь стіну.',
    },
  },
  {
    src: '/works/daikin-display.webp',
    position: '50% 30%',
    title: { sk: 'Spustené zariadenie', en: 'System up and running', uk: 'Запущене обладнання' },
    text: {
      sk: 'Jednotka Daikin v prevádzke, nad ňou rozvody s čerpadlom a tlakomermi.',
      en: 'Daikin unit in operation, with the pump and gauges above it.',
      uk: 'Блок Daikin у роботі, над ним розведення з насосом і манометрами.',
    },
  },
  {
    src: '/works/daikin-basement.webp',
    position: '50% 45%',
    title: { sk: 'Montáž v pivnici', en: 'Basement installation', uk: 'Монтаж у підвалі' },
    text: {
      sk: 'Stojaca jednotka Daikin a izolované potrubie pod stropom.',
      en: 'Floor-standing Daikin unit and insulated pipes under the ceiling.',
      uk: 'Підлоговий блок Daikin та ізольовані труби під стелею.',
    },
  },
  {
    src: '/works/daikin-wiring.webp',
    position: '50% 45%',
    title: {
      sk: 'Elektrické zapojenie',
      en: 'Electrical connection',
      uk: 'Електричне підключення',
    },
    text: {
      sk: 'Jednotka Daikin počas zapájania, medené rozvody sú už hotové.',
      en: 'Daikin unit during wiring, with the copper piping already in place.',
      uk: 'Блок Daikin під час підключення, мідне розведення вже готове.',
    },
  },
  {
    src: '/works/daikin-niche.webp',
    position: '50% 40%',
    title: {
      sk: 'Montáž do úzkeho výklenku',
      en: 'Fitted into a narrow niche',
      uk: 'Монтаж у вузькій ніші',
    },
    text: {
      sk: 'Jednotka Daikin, dve expanzné nádoby a medené rozvody nad ňou.',
      en: 'Daikin unit with two expansion vessels and copper piping above it.',
      uk: 'Блок Daikin, два розширювальні баки та мідне розведення над ним.',
    },
  },
  {
    src: '/works/copper-piping.webp',
    title: { sk: 'Medené rozvody', en: 'Copper piping', uk: 'Мідне розведення' },
    text: {
      sk: 'Uzatváracie ventily, tlakomery, čerpadlo a expanzné nádoby.',
      en: 'Shut-off valves, gauges, a pump and expansion vessels.',
      uk: 'Запірні крани, манометри, насос і розширювальні баки.',
    },
  },
  {
    src: '/works/insulated-piping.webp',
    title: { sk: 'Izolované rozvody', en: 'Insulated piping', uk: 'Ізольоване розведення' },
    text: {
      sk: 'Potrubie v izolácii, filter a dve expanzné nádoby nad jednotkou.',
      en: 'Insulated pipes, a filter and two expansion vessels above the unit.',
      uk: 'Труби в ізоляції, фільтр і два розширювальні баки над блоком.',
    },
  },
  {
    src: '/works/mut-unit.webp',
    position: '50% 40%',
    title: {
      sk: 'Zapojenie jednotky Mut',
      en: 'Connecting a Mut unit',
      uk: 'Підключення блока Mut',
    },
    text: {
      sk: 'Medené potrubie, obehové čerpadlo, filter a expanzná nádoba.',
      en: 'Copper pipes, circulation pump, filter and expansion vessel.',
      uk: 'Мідні труби, циркуляційний насос, фільтр і розширювальний бак.',
    },
  },
];
