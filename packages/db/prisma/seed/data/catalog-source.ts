// @ts-nocheck — data module ported verbatim from the Terra Energia landing (src/catalog.js).
// Source: Comklima «Katalóg produktov 2026», Daikin + Samsung pages. Prices EUR excl. VAT.
// ─────────────────────────────────────────────────────────────────────────────
// Product catalog — Daikin & Samsung
// Source: "Katalóg produktov 2026" (supplier price catalog, prices in EUR).
//
// Prices:
//   list  — catalog list price, EUR excl. VAT ("Cenníková cena bez DPH")
//   promo — campaign / HCE / clearance price, EUR excl. VAT
//           ("HCE cena", "Akciová cena", "Výpredaj")
// Promo prices are shown only inside PROMO.from … PROMO.to; outside that window
// the site automatically falls back to list prices. Update PROMO (and the rows)
// when a new catalog arrives.
// Prices are for equipment only — installation is quoted separately.
// ─────────────────────────────────────────────────────────────────────────────

export const VAT_RATE = 0.23;
export const PROMO = { from: '2026-05-01', to: '2026-08-31' };

export function isPromoActive(now = new Date()) {
  const from = new Date(`${PROMO.from}T00:00:00`);
  const to = new Date(`${PROMO.to}T23:59:59`);
  return now >= from && now <= to;
}

export const gross = net => Math.round(net * (1 + VAT_RATE) * 100) / 100;

// ── Labels ─────────────────────────────────────────────────────────────────
// Every translated label is [en, ua, sk].
export const LANG_INDEX = { en: 0, ua: 1, sk: 2 };

export const SYSTEMS = {
  mono: ['Single-split', 'Моно-спліт', 'Monosplit'],
  multiOutdoor: ['Multi-split outdoor unit', 'Мульти-спліт — зовнішній блок', 'Multisplit — vonkajšia jednotka'],
  multiIndoor: ['Multi-split indoor unit', 'Мульти-спліт — внутрішній блок', 'Multisplit — vnútorná jednotka'],
  ventilation: ['Ventilation & heat recovery', 'Вентиляція з рекуперацією', 'Vetranie s rekuperáciou'],
};

export const UNIT_TYPES = {
  wall: ['Wall-mounted', 'Настінний', 'Nástenná'],
  floor: ['Floor console', 'Підлоговий (парапетний)', 'Parapetná'],
  duct: ['Ducted', 'Канальний', 'Kanálová'],
  cassette4: ['4-way cassette', '4-потокова касета', '4-cestná kazeta'],
  cassetteRound: ['Round-flow cassette', 'Касета з круговим потоком', 'Kazeta s kruhovým výfukom'],
  cassette1: ['1-way cassette', '1-потокова касета', '1-cestná kazeta'],
  outdoor: ['Outdoor unit', 'Зовнішній блок', 'Vonkajšia jednotka'],
  ventilation: ['Ventilation unit', 'Вентиляційна установка', 'Vetracia jednotka'],
  heater: ['Electric duct heater', 'Канальний електронагрівач', 'Elektrický ohrievač'],
};

export const BADGES = {
  new: ['New', 'Новинка', 'Novinka'],
  special: ['Special offer', 'Спецпропозиція', 'Špeciálna ponuka'],
};

export const FINISHES = {
  white: ['White', 'Білий', 'Biela'],
  silver: ['Silver', 'Сріблястий', 'Strieborná'],
  black: ['Black', 'Чорний', 'Čierna'],
  blueFabric: ['Blue fabric', 'Синя тканина', 'Modrá látka'],
  greyFabric: ['Grey fabric', 'Сіра тканина', 'Šedá látka'],
  darkLeather: ['Dark leather', 'Темна шкіра', 'Tmavá koža'],
  lightWood: ['Light wood', 'Світле дерево', 'Svetlé drevo'],
  darkWood: ['Dark wood', 'Темне дерево', 'Tmavé drevo'],
};

export const ACCESSORY_TYPES = {
  panel: ['Decoration panel', 'Декоративна панель', 'Dekoračný panel'],
  irRemote: ['Infrared remote control', 'ІЧ-пульт', 'Infra-červený diaľkový ovládač'],
  solarRemote: ['Solar infrared remote', 'Сонячний ІЧ-пульт', 'Solárny infračervený ovládač'],
  wiredMadoka: ['Wired controller Madoka', 'Дротовий пульт Madoka', 'Káblový ovládač Madoka'],
  wired: ['Wired controller', 'Дротовий пульт', 'Káblový ovládač'],
  wiredTouch: ['Wired touch controller', 'Дротовий сенсорний пульт', 'Dotykový káblový ovládač'],
  wiredRemote: ['Wired remote controller', 'Дротовий дистанційний пульт', 'Káblový diaľkový ovládač'],
  wifi: ['Wi-Fi control adapter', 'Wi-Fi адаптер керування', 'Wi-Fi riadiaci adaptér'],
  wifiKit: ['Wi-Fi kit', 'Wi-Fi комплект', 'Wi-Fi kit'],
};

export const FEATURES = {
  wifiIncluded: ['Wi-Fi adapter included', 'Wi-Fi адаптер у комплекті', 'Wi-Fi adaptér je súčasťou dodávky'],
  wifiBuiltIn: ['Wi-Fi adapter built into the unit', 'Wi-Fi адаптер вбудований у блок', 'Wi-Fi adaptér je zabudovaný v jednotke'],
  wifiOptional: ['Online control (optional adapter)', 'Онлайн-керування (адаптер опційно)', 'Online ovládač (voliteľný)'],
  smartThings: ['Wi-Fi control via Samsung SmartThings', 'Wi-Fi керування через Samsung SmartThings', 'Wi-Fi Samsung SmartThings'],
  a3: ['Seasonal efficiency up to A+++', 'Сезонна ефективність до A+++', 'Sezónna účinnosť až do triedy A+++'],
  a2: ['Seasonal efficiency up to A++ in cooling', 'Сезонна ефективність до A++ при охолодженні', 'Sezónna účinnosť až do triedy A++ pri chladení'],
  flashStreamer: ['Flash Streamer air purification', 'Очищення повітря Flash Streamer', 'Flash Streamer'],
  titaniumFilter: ['Titanium apatite deodorising filter', 'Титан-апатитовий дезодоруючий фільтр', 'Titánium apatitový deodorizačný filter'],
  silverFilter: ['Silver filter against dust and allergens', 'Срібний фільтр від пилу та алергенів', 'Strieborný filter na odstránenie nečistôt a alergénov'],
  threeFilters: ['Three air filters for clean air', 'Три повітряні фільтри', '3 rôzne vzduchové filtre'],
  smartSensors: ['Intelligent sensors for even temperature and airflow', 'Розумні датчики для рівномірної температури та потоку', 'Inteligentné snímače pre optimálnu teplotu a distribúciu vzduchu'],
  gridEye: ['Grid-Eye presence sensor', 'Датчик присутності Grid-Eye', 'Grid Eye snímač'],
  thermalSensor: ['Intelligent thermal sensor', 'Інтелектуальний тепловий сенсор', 'Inteligentný tepelný senzor'],
  humiditySensor: ['Humidity sensor', 'Датчик вологості', 'Senzor na meranie vlhkosti'],
  humidityControl: ['Intelligent humidity control', 'Інтелектуальний контроль вологості', 'Inteligentné ovládanie vlhkosti'],
  daikinEye: ['2-zone Daikin Eye motion sensor', '2-зонний датчик руху Daikin Eye', '2-zónový snímač pohybu Daikin Eye'],
  smartEye: ['Motion-sensor controlled ventilation and purification', 'Вентиляція та очищення за датчиком руху', 'Vetranie a čistenie vzduchu riadené pohybovým snímačom'],
  airflow3d: ['3D airflow', '3D-розподіл повітря', '3D prúdenie vzduchu'],
  heatBoost: ['Heat Boost fast warm-up', 'Швидкий прогрів Heat Boost', 'Heat Boost (rýchle spustenie ohrevu)'],
  coanda: ['Coanda airflow for cooling and heating', 'Ефект Коанда для охолодження та обігріву', 'Coanda efekt — chladenie/vykurovanie'],
  dualFlaps: ['Two flaps for wider air throw', 'Дві заслінки для кращого розподілу повітря', 'Dve klapky na lepšiu distribúciu a dosah prúdenia vzduchu'],
  veryQuiet: ['Very quiet operation', 'Дуже тиха робота', 'Veľmi tichá prevádzka'],
  quiet: ['Quiet operation', 'Тиха робота', 'Tichá prevádzka'],
  freshAir: ['Fresh air supply', 'Подача свіжого повітря', 'Prívod čerstvého vzduchu'],
  selfCleaning: ['Self-cleaning filter', 'Самоочисний фільтр', 'Samočistiaci filter'],
  sleepMode: ['Comfort sleep mode', 'Комфортний режим сну', 'Funkcia komfortného režimu spánku'],
  nightMode: ['Night setback mode', 'Нічний режим', 'Režim nočného nastavenia'],
  standbySaving: ['Energy-saving standby', 'Енергоощадний режим очікування', 'Energeticky úsporná prevádzka počas pohotovostného režimu'],
  comfortAirflow: ['Comfort airflow mode', 'Режим комфортного потоку', 'Režim komfortného prúdenia vzduchu'],
  timer24: ['24-hour timer', '24-годинний таймер', '24-hodinový časovač'],
  airFilter: ['Air filter', 'Повітряний фільтр', 'Vzduchový filter'],
  modernDesign: ['Modern design', 'Сучасний дизайн', 'Moderný dizajn'],
  compactDesign: ['Space-saving design', 'Компактний дизайн', 'Priestorovo úsporný dizajn'],
  finishes3: ['Three colour finishes', 'Три кольорові виконання', '3 farebné prevedenia'],
  finishesLuxury: ['Luxury finishes: fabric, leather, wood', 'Преміум-оздоблення: тканина, шкіра, дерево', 'Luxusné prevedenia: látka, koža, drevo'],
  dualDischarge: ['Dual air discharge for optimal heating', 'Подвійний вихід повітря для обігріву', 'Duálny výfuk vzduchu na optimálne vykurovanie'],
  floorWarming: ['Floor warming function', 'Функція підігріву підлоги', 'Floor warming (vyhrievanie podlahy)'],
  heatCool: ['Heating and cooling in one unit', 'Обігрів і охолодження в одному блоці', 'Vykurovanie a chladenie v jednom'],
  slimDuct: ['Compact ducted unit only 200 mm high', 'Компактний канальний блок висотою лише 200 мм', 'Kompaktná kanálová jednotka s výškou len 200 mm'],
  concealed: ['Discreetly concealed in the ceiling', 'Прихований монтаж у стелі', 'Diskrétne ukrytá v strope'],
  autoFilterClean: ['Automatic filter cleaning', 'Автоматичне очищення фільтра', 'Funkcia automatického čistenia filtra'],
  multiZone: ['Multi-zoning kit', 'Комплект мультизонування', 'Multi-zónovací set'],
  flatCassette: ['Fully flush-mounted cassette', 'Повністю пласка касета', 'Úplne plochá kazetová jednotka'],
  quietestCassette: ['One of the quietest cassettes on the market', 'Одна з найтихіших касет на ринку', 'Najtichšia kazetová jednotka na trhu'],
  sensorSaving: ['Optional sensors save up to 27% energy', 'Опційні датчики — економія до 27% енергії', 'Voliteľné snímače — úspora až 27% energie'],
  roundFlow: ['360° air distribution', 'Розподіл повітря на 360°', 'Distribúcia vzduchu v rozsahu 360°'],
  stylishPanel: ['Modern decoration panel', 'Сучасна декоративна панель', 'Moderný a štýlový dekoračný panel'],
  lowConsumption: ['Reduced energy consumption', 'Знижене енергоспоживання', 'Znížená spotreba energie'],
  windFree: ['Two-stage cooling with draught-free WindFree™ mode', 'Двоступеневе охолодження без протягів WindFree™', 'Dvojstupňové chladenie — bezprievanový WindFree™ režim'],
  fastCooling: ['Fast cooling mode', 'Режим швидкого охолодження', 'Režim rýchleho chladenia'],
  motionWings: ['Motion Wings with AI Motion Wind modes', 'Технологія Motion Wings з режимами AI Motion Wind', 'Technológia Motion Wings s režimami AI Motion Wind'],
  filter4in1: ['4-in-1 filter + Easy Filter', 'Фільтр 4-в-1 + Easy Filter', '4 in 1 filter + Easy filter'],
  triCare: ['Tri-Care filter + Easy Filter Plus', 'Фільтр Tri-Care + Easy Filter Plus', 'Tri-care filter + Easy Filter Plus'],
  easyFilter: ['Easy Filter Plus', 'Easy Filter Plus', 'Easy Filter Plus'],
  freezeWash: ['Freeze Wash self-cleaning', 'Самоочищення Freeze Wash', 'Freeze Wash'],
  aiControl: ['AI-powered control', 'Керування зі штучним інтелектом', 'Ovládanie pomocou umelej inteligencie (AI)'],
  radarSensor: ['Integrated radar sensor', 'Вбудований радарний сенсор', 'Integrovaný radarový senzor'],
  motionSensor: ['Integrated motion sensor (MDS)', 'Вбудований датчик руху (MDS)', 'Integrovaný senzor pohybu (MDS)'],
  solarRemote: ['Solar infrared remote included', 'Сонячний ІЧ-пульт у комплекті', 'Infračervený solárny ovládač je súčasťou balenia'],
  twoWayAir: ['2-way air distribution', '2-сторонній розподіл повітря', '2-cestná distribúcia vzduchu'],
  hdFilter: ['HD filter', 'HD-фільтр', 'HD filter'],
  goodSleep: ['Good Sleep mode', 'Режим Good Sleep', 'Good Sleep režim'],
  duraFin: ['DuraFin+ heat exchanger', 'Теплообмінник DuraFin+', 'Výmenník tepla DuraFin+'],
  compact: ['Compact body', 'Компактний корпус', 'Kompaktný tvar'],
  condensatePump: ['Built-in condensate pump', 'Вбудований дренажний насос', 'Zabudované čerpadlo kondenzátu'],
  tempHumSensor: ['Built-in temperature & humidity sensor', 'Вбудований датчик температури та вологості', 'Zabudovaný senzor teploty a vlhkosti'],
  airThrow8: ['8 m air throw', 'Дальність потоку 8 м', '8 m dosah vzduchu'],
  windFreeQuiet: ['Low noise in WindFree mode', 'Низький шум у режимі WindFree', 'Nízka hlučnosť v režime WindFree'],
  highEfficiency: ['High efficiency in cooling and heating', 'Висока ефективність в охолодженні та обігріві', 'Vysoká účinnosť pri chladení aj kúrení'],
  multiOnlyMxf: ['For Daikin MXF multi-split systems only', 'Лише для мульти-систем Daikin MXF', 'Len pre multisystémy MXF'],
  multiConnect: ['Connect several indoor units to one outdoor unit', 'Кілька внутрішніх блоків на один зовнішній', 'Viac vnútorných jednotiek na jednu vonkajšiu'],
  ecodesign: ['Meets ErP / Ecodesign directive', 'Відповідає директиві ErP / Ecodesign', 'Jednotka spĺňa smernicu ErP/Ekodizajn'],
  hepExchanger: ['High-efficiency paper (HEP) heat exchanger', 'Теплообмінник з високоефективного паперу (HEP)', 'Výmenník tepla s HEP (papier s vysokou účinnosťou)'],
  wiredControl: ['Simple wired control', 'Просте дротове керування', 'Jednoduché ovládanie s káblovým ovládačom'],
  lowNoiseHighEff: ['Low noise, high efficiency, low consumption', 'Низький шум, висока ефективність, мале споживання', 'Nízka hlučnosť, vysoká účinnosť, nízka spotreba'],
  heaterSimple: ['Simple electric pre-heating for VAM units', 'Простий електропідігрів для установок VAM', 'Jednoduché riešenie elektrického ohrevu s VAM jednotkami'],
  heaterCold: ['More comfort at low outdoor temperatures', 'Більше комфорту при низьких зовнішніх температурах', 'Zvýšený komfort pri nízkych vonkajších teplotách'],
  heaterSensors: ['Flow and temperature sensor, adjustable set-point', 'Датчик потоку й температури, регульована уставка', 'Prietokový a teplotný senzor, flexibilné nastavenie teploty'],
  heaterProtection: ['Two-stage protection: manual and automatic', 'Двоступеневий захист: ручний та автоматичний', 'Zvýšená ochrana s 2 stupňami: manuálna a automatická'],
};

export const NOTES = {
  cvxmOnly: [
    'CVXM20B connects only to outdoor units 2MXM40–50A and 3MXM40–52A.',
    'CVXM20B підключається лише до зовнішніх блоків 2MXM40–50A та 3MXM40–52A.',
    'CVXM20B len na vonkajšiu jednotku 2MXM40–50A a 3MXM40–52A.',
  ],
  multiOnly15: [
    '1.5 kW models are for multi-split systems only.',
    'Моделі 1,5 кВт — лише для мульти-спліт систем.',
    'Modely 1,5 kW len pre multi systémy.',
  ],
  ecoSpecial: [
    'Indoor unit offered as a special price combination with a compatible outdoor unit.',
    'Внутрішній блок за спецціною в комбінації із сумісним зовнішнім блоком.',
    'Kombinácia kompletného klimatizačného zariadenia s kompatibilnou vonkajšou jednotkou.',
  ],
  accompanyOutdoor: [
    'Combine with a multi-split outdoor unit of the same brand.',
    'Поєднується із зовнішнім мульти-спліт блоком того ж бренду.',
    'Kombinuje sa s vonkajšou multisplit jednotkou rovnakej značky.',
  ],
  needsPanel: [
    'Decoration panel and controller are ordered separately.',
    'Декоративна панель і пульт замовляються окремо.',
    'Dekoračný panel a ovládač sa objednávajú samostatne.',
  ],
};

// ── Row helpers ────────────────────────────────────────────────────────────
// Climate unit row: [model, outdoor, coolKw, heatKw, seer, noiseDb, dims, list, promo, extra?]
// dims = W/H/D in mm. Use null for values the catalog does not state.
function units(rows, finishes) {
  return rows.map(([model, outdoor, cool, heat, seer, noise, dims, list, promo, extra = {}]) => {
    let finish = null;
    if (finishes) {
      const suffix = Object.keys(finishes).find(s => model.endsWith(s));
      finish = suffix ? finishes[suffix] : null;
    }
    return { model, outdoor, cool, heat, seer, noise, dims, list, promo, finish, ...extra };
  });
}

// Accessory row: [model, typeKey, list, promo]
function acc(rows) {
  return rows.map(([model, type, list, promo]) => ({ model, type, list, promo }));
}

const DAIKIN_COLOURS = { CW: 'white', CS: 'silver', CB: 'black' };
const DAIKIN_LUXURY = { DP: 'lightWood', DC: 'blueFabric', DG: 'greyFabric', DL: 'darkLeather', DY: 'darkWood' };
const EMURA_COLOURS = { AW: 'white', AS: 'silver', AB: 'black' };
const SAMSUNG_COLOURS = { AWNEU: 'white', ABNEU: 'black' };

// Shared feature sets
const F_STYLISH = ['wifiBuiltIn', 'a3', 'smartSensors', 'threeFilters', 'flashStreamer', 'titaniumFilter', 'silverFilter', 'gridEye', 'humidityControl', 'finishes3'];
const F_STYLISH_LUX = ['finishesLuxury', 'wifiBuiltIn', 'a3', 'smartSensors', 'flashStreamer', 'titaniumFilter', 'silverFilter', 'gridEye', 'humidityControl'];
const F_EMURA = ['modernDesign', 'thermalSensor', 'humiditySensor', 'airflow3d', 'heatBoost', 'finishes3', 'coanda', 'titaniumFilter', 'flashStreamer'];
const F_PERFERA2 = ['dualFlaps', 'flashStreamer', 'titaniumFilter', 'silverFilter', 'daikinEye', 'airflow3d', 'heatBoost', 'a3', 'veryQuiet', 'wifiIncluded'];
const F_COMFORA = ['modernDesign', 'airflow3d', 'titaniumFilter', 'silverFilter', 'veryQuiet', 'a2', 'compactDesign', 'nightMode', 'wifiIncluded'];
const F_PERFERA_FLOOR = ['heatCool', 'dualDischarge', 'flashStreamer', 'titaniumFilter', 'heatBoost', 'floorWarming', 'quiet', 'a3', 'wifiIncluded'];
const F_FFA = ['flatCassette', 'quietestCassette', 'sensorSaving', 'airFilter', 'wifiOptional'];
const F_PREMIERE_PLUS = ['windFree', 'fastCooling', 'motionWings', 'filter4in1', 'freezeWash', 'aiControl', 'radarSensor', 'smartThings', 'solarRemote'];
const F_PREMIERE = ['windFree', 'fastCooling', 'motionWings', 'filter4in1', 'freezeWash', 'aiControl', 'smartThings', 'solarRemote'];
const F_ELITE = ['windFree', 'fastCooling', 'triCare', 'freezeWash', 'aiControl', 'motionSensor', 'smartThings', 'solarRemote'];
const F_AVANT_S2 = ['windFree', 'fastCooling', 'triCare', 'freezeWash', 'aiControl', 'smartThings', 'solarRemote'];
const F_COMFORT_S2 = ['windFree', 'fastCooling', 'easyFilter', 'freezeWash', 'aiControl', 'smartThings', 'solarRemote'];
const F_MINI4 = ['compact', 'windFree', 'condensatePump', 'tempHumSensor', 'airThrow8', 'windFreeQuiet'];
const F_MINI1 = ['windFree', 'windFreeQuiet', 'highEfficiency', 'condensatePump', 'tempHumSensor'];

const MADOKA = ['BRC1H52', 'wiredMadoka', 226, 181];

// ── Series ─────────────────────────────────────────────────────────────────
export const SERIES = [
  // ═══ DAIKIN · single-split ═══════════════════════════════════════════════
  {
    id: 'daikin-stylish', brand: 'Daikin', name: 'Stylish R32', system: 'mono', type: 'wall',
    award: 'Good Design Award 2017', features: F_STYLISH,
    units: units([
      ['FTXA20CW', 'RXA20A', 2.0, 2.5, 8.75, 19, '798/295/189', 2369, 1896],
      ['FTXA20CS', 'RXA20A', 2.0, 2.5, 8.75, 19, '798/295/189', 2464, 1972],
      ['FTXA20CB', 'RXA20A', 2.0, 2.5, 8.75, 19, '798/295/189', 2397, 1918],
      ['FTXA25CW', 'RXA25A', 2.5, 2.8, 8.74, 19, '798/295/189', 2482, 1987],
      ['FTXA25CS', 'RXA25A', 2.5, 2.8, 8.74, 19, '798/295/189', 2563, 2052],
      ['FTXA25CB', 'RXA25A', 2.5, 2.8, 8.74, 19, '798/295/189', 2508, 2008],
      ['FTXA35CW', 'RXA35A', 3.4, 4.0, 8.73, 19, '798/295/189', 2887, 2311],
      ['FTXA35CS', 'RXA35A', 3.4, 4.0, 8.73, 19, '798/295/189', 2981, 2386],
      ['FTXA35CB', 'RXA35A', 3.4, 4.0, 8.73, 19, '798/295/189', 2920, 2337],
      ['FTXA42CW', 'RXA42B', 4.2, 5.4, 7.50, 21, '798/295/189', 3403, 2723],
      ['FTXA42CS', 'RXA42B', 4.2, 5.4, 7.50, 21, '798/295/189', 3508, 2807],
      ['FTXA42CB', 'RXA42B', 4.2, 5.4, 7.50, 21, '798/295/189', 3442, 2755],
      ['FTXA50CW', 'RXA50B', 5.0, 5.8, 7.33, 24, '798/295/189', 3780, 3025],
      ['FTXA50CS', 'RXA50B', 5.0, 5.8, 7.33, 24, '798/295/189', 3884, 3108],
      ['FTXA50CB', 'RXA50B', 5.0, 5.8, 7.33, 24, '798/295/189', 3821, 3058],
    ], DAIKIN_COLOURS),
  },
  {
    id: 'daikin-stylish-luxury', brand: 'Daikin', name: 'Stylish R32 Luxury Series', system: 'mono', type: 'wall',
    badge: 'new', features: F_STYLISH_LUX,
    units: units([
      ['FTXA20DP', 'RXA20A', 2.0, 2.5, 8.75, 19, '798/295/189', 2767, 2214],
      ['FTXA20DC', 'RXA20A', 2.0, 2.5, 8.75, 19, '798/295/189', 2767, 2214],
      ['FTXA20DG', 'RXA20A', 2.0, 2.5, 8.75, 19, '798/295/189', 2796, 2237],
      ['FTXA20DL', 'RXA20A', 2.0, 2.5, 8.75, 19, '798/295/189', 2796, 2237],
      ['FTXA20DY', 'RXA20A', 2.0, 2.5, 8.75, 19, '798/295/189', 2796, 2237],
      ['FTXA25DP', 'RXA25A', 2.5, 2.8, 8.74, 19, '798/295/189', 2859, 2288],
      ['FTXA25DC', 'RXA25A', 2.5, 2.8, 8.74, 19, '798/295/189', 2859, 2288],
      ['FTXA25DG', 'RXA25A', 2.5, 2.8, 8.74, 19, '798/295/189', 2885, 2309],
      ['FTXA25DL', 'RXA25A', 2.5, 2.8, 8.74, 19, '798/295/189', 2885, 2309],
      ['FTXA25DY', 'RXA25A', 2.5, 2.8, 8.74, 19, '798/295/189', 2885, 2309],
      ['FTXA35DP', 'RXA35A', 3.4, 4.0, 8.73, 19, '798/295/189', 3279, 2624],
      ['FTXA35DC', 'RXA35A', 3.4, 4.0, 8.73, 19, '798/295/189', 3279, 2624],
      ['FTXA35DG', 'RXA35A', 3.4, 4.0, 8.73, 19, '798/295/189', 3312, 2651],
      ['FTXA35DL', 'RXA35A', 3.4, 4.0, 8.73, 19, '798/295/189', 3312, 2651],
      ['FTXA35DY', 'RXA35A', 3.4, 4.0, 8.73, 19, '798/295/189', 3312, 2651],
      ['FTXA42DP', 'RXA42B', 4.2, 5.4, 7.50, 21, '798/295/189', 3796, 3038],
      ['FTXA42DC', 'RXA42B', 4.2, 5.4, 7.50, 21, '798/295/189', 3796, 3038],
      ['FTXA42DG', 'RXA42B', 4.2, 5.4, 7.50, 21, '798/295/189', 3836, 3070],
      ['FTXA42DL', 'RXA42B', 4.2, 5.4, 7.50, 21, '798/295/189', 3836, 3070],
      ['FTXA42DY', 'RXA42B', 4.2, 5.4, 7.50, 21, '798/295/189', 3836, 3070],
      ['FTXA50DP', 'RXA50B', 5.0, 5.8, 7.33, 24, '798/295/189', 4171, 3338],
      ['FTXA50DC', 'RXA50B', 5.0, 5.8, 7.33, 24, '798/295/189', 4171, 3338],
      ['FTXA50DG', 'RXA50B', 5.0, 5.8, 7.33, 24, '798/295/189', 4211, 3370],
      ['FTXA50DL', 'RXA50B', 5.0, 5.8, 7.33, 24, '798/295/189', 4211, 3370],
      ['FTXA50DY', 'RXA50B', 5.0, 5.8, 7.33, 24, '798/295/189', 4211, 3370],
    ], DAIKIN_LUXURY),
  },
  {
    id: 'daikin-emura3', brand: 'Daikin', name: 'Emura 3 R32', system: 'mono', type: 'wall',
    award: 'Red Dot Winner 2022', features: F_EMURA,
    units: units([
      ['FTXJ20AW', 'RXJ20A', 2.0, 2.5, 8.75, 19, '900/305/212', 2580, 2064],
      ['FTXJ20AS', 'RXJ20A', 2.0, 2.5, 8.75, 19, '900/305/212', 2687, 2150],
      ['FTXJ20AB', 'RXJ20A', 2.0, 2.5, 8.75, 19, '900/305/212', 2611, 2089],
      ['FTXJ25AW', 'RXJ25A', 2.5, 2.8, 8.74, 19, '900/305/212', 2700, 2161],
      ['FTXJ25AS', 'RXJ25A', 2.5, 2.8, 8.74, 19, '900/305/212', 2794, 2236],
      ['FTXJ25AB', 'RXJ25A', 2.5, 2.8, 8.74, 19, '900/305/212', 2732, 2186],
      ['FTXJ35AW', 'RXJ35A', 3.4, 4.0, 8.73, 19, '900/305/212', 3141, 2513],
      ['FTXJ35AS', 'RXJ35A', 3.4, 4.0, 8.73, 19, '900/305/212', 3250, 2600],
      ['FTXJ35AB', 'RXJ35A', 3.4, 4.0, 8.73, 19, '900/305/212', 3180, 2544],
      ['FTXJ42AW', 'RXJ42A', 4.2, 5.4, 7.50, 21, '900/305/212', 3749, 3000],
      ['FTXJ42AS', 'RXJ42A', 4.2, 5.4, 7.50, 21, '900/305/212', 3871, 3097],
      ['FTXJ42AB', 'RXJ42A', 4.2, 5.4, 7.50, 21, '900/305/212', 3795, 3037],
      ['FTXJ50AW', 'RXJ50A', 5.0, 5.8, 7.33, 24, '900/305/212', 4105, 3284],
      ['FTXJ50AS', 'RXJ50A', 5.0, 5.8, 7.33, 24, '900/305/212', 4225, 3380],
      ['FTXJ50AB', 'RXJ50A', 5.0, 5.8, 7.33, 24, '900/305/212', 4152, 3322],
    ], EMURA_COLOURS),
  },
  {
    id: 'daikin-perfera2', brand: 'Daikin', name: 'Perfera II R32', system: 'mono', type: 'wall',
    features: F_PERFERA2,
    units: units([
      ['FTXM20A', 'RXM20A', 2.0, 2.5, 9.47, 19, '804/298/252', 1592, 1275],
      ['FTXM25A', 'RXM25A9', 2.5, 2.8, 9.47, 19, '804/298/252', 1653, 1323],
      ['FTXM35A', 'RXM35A9', 3.5, 4.0, 9.25, 19, '804/298/252', 1840, 1472],
      ['FTXM42A', 'RXM42A', 4.2, 5.4, 9.25, 21, '804/298/252', 2203, 1763],
      ['FTXM50A', 'RXM50A8', 5.0, 5.8, 7.55, 27, '804/298/252', 2447, 1958],
      ['FTXM60A', 'RXM60A', 6.0, 7.0, 6.90, 30, '998/299/292', 2938, 2351],
      ['FTXM71A', 'RXM71A', 7.1, 8.2, 6.20, 32, '998/299/292', 3523, 2820],
    ]),
  },
  {
    id: 'daikin-ururu-sarara', brand: 'Daikin', name: 'Ururu Sarara R32', system: 'mono', type: 'wall',
    award: 'Red Dot Design Award 2013',
    features: ['humidityControl', 'freshAir', 'smartEye', 'sleepMode', 'flashStreamer', 'titaniumFilter', 'selfCleaning', 'a3', 'veryQuiet', 'wifiOptional'],
    units: units([
      ['FTXZ25N', 'RXZ25N', 2.5, 3.6, 9.54, 19, '798/295/372', 3446, 2757],
      ['FTXZ35N', 'RXZ35N', 3.5, 5.0, 9.00, 19, '798/295/372', 3914, 3132],
      ['FTXZ50N', 'RXZ50N', 5.0, 6.3, 8.60, 23, '798/295/372', 5108, 4088],
    ]),
    accessories: acc([['BRP069B42', 'wifi', 36, 29]]),
  },
  {
    id: 'daikin-comfora', brand: 'Daikin', name: 'Comfora New R32', system: 'mono', type: 'wall',
    features: F_COMFORA,
    units: units([
      ['FTXP20N9', 'RXP20N9', 2.0, 2.5, 7.2, 19, '770/286/225', 1179, 944],
      ['FTXP25N9', 'RXP25N9', 2.5, 3.0, 7.2, 19, '770/286/225', 1225, 981],
      ['FTXP35N9', 'RXP35N9', 3.5, 4.0, 7.2, 20, '770/286/225', 1363, 1091],
      ['FTXP50N9', 'RXP50N8', 5.0, 5.6, 7.1, 27, '990/295/263', 1813, 1451],
      ['FTXP60N', 'RXP60N9', 6.0, 7.0, 6.82, 30, '990/295/263', 2176, 1741],
      ['FTXP71N', 'RXP71N9', 7.1, 8.2, 6.2, 32, '990/295/263', 2609, 2088],
    ]),
  },
  {
    id: 'daikin-sensira-f', brand: 'Daikin', name: 'Sensira F R32', system: 'mono', type: 'wall',
    features: ['standbySaving', 'a2', 'quiet', 'airFilter', 'comfortAirflow', 'timer24', 'wifiIncluded'],
    units: units([
      ['FTXF20F', 'RXF20F', 2.0, 2.4, 6.50, 20, '770/286/225', 902, 722],
      ['FTXF25F', 'RXF25F', 2.5, 2.8, 6.50, 20, '770/286/225', 955, 765],
      ['FTXF35F', 'RXF35F', 3.3, 3.5, 6.50, 20, '770/286/225', 1012, 811],
      ['FTXF42F', 'RXF42F', 4.2, 4.6, 6.50, 22, '770/286/225', 1215, 972],
      ['FTXF50F', 'RXF50F', 5.0, 5.4, 6.50, 31, '770/286/225', 1596, 1277],
      ['FTXF60F', 'RXF60D9', 6.0, 6.4, 6.15, 33, '990/295/263', 1850, 1481],
      ['FTXF71F', 'RXF71D9', 7.1, 8.2, 5.15, 34, '990/295/263', 2220, 1777],
    ]),
  },
  {
    id: 'daikin-perfera-floor', brand: 'Daikin', name: 'Perfera R32', system: 'mono', type: 'floor',
    features: F_PERFERA_FLOOR,
    units: units([
      ['FVXM25B', 'RXM25A9', 2.4, 3.4, 8.55, 20, '750/600/238', 2203, 1763],
      ['FVXM35B', 'RXM35A9', 3.4, 4.5, 8.11, 20, '750/600/238', 2481, 1985],
      ['FVXM50B', 'RXM50A8', 5.0, 5.8, 7.20, 27, '750/600/238', 3124, 2500],
    ]),
  },
  {
    id: 'daikin-fdxm', brand: 'Daikin', name: 'FDXM-F9 R32', system: 'mono', type: 'duct',
    features: ['slimDuct', 'concealed', 'autoFilterClean', 'multiZone', 'airFilter', 'wifiOptional'],
    units: units([
      ['FDXM25F9', 'RXM25A9', 2.4, 3.2, 5.79, 27, '750/200/620', 1622, 1298],
      ['FDXM35F9', 'RXM35A9', 3.4, 4.0, 5.35, 27, '750/200/620', 1887, 1510],
      ['FDXM50F9', 'RXM50A8', 5.0, 5.8, 5.70, 30, '1150/200/620', 2699, 2160],
      ['FDXM60F9', 'RXM60A', 6.0, 7.0, 5.56, 30, '1150/200/620', 3350, 2681],
    ]),
    accessories: acc([
      ['BRC4C65', 'irRemote', 199, 160],
      MADOKA,
      ['BRP069C81', 'wifi', 167, 134],
    ]),
  },
  {
    id: 'daikin-fcag', brand: 'Daikin', name: 'FCAG-B R32', system: 'mono', type: 'cassetteRound',
    features: ['roundFlow', 'stylishPanel', 'lowConsumption', 'airFilter', 'wifiOptional'], note: 'needsPanel',
    units: units([
      ['FCAG35B', 'RXM35A9', 3.4, 4.2, 6.51, 27, '840/840/204', 2220, 1776],
      ['FCAG50B', 'RXM50A8', 5.0, 6.0, 6.46, 27, '840/840/204', 2651, 2122],
      ['FCAG60B', 'RXM60A', 5.7, 7.0, 6.40, 28, '840/840/204', 2996, 2398],
    ]),
    accessories: acc([
      ['BYCQ140E', 'panel', 369, 296],
      ['BRC7FA532F', 'irRemote', 240, 192],
      MADOKA,
      ['BRP069C82', 'wifi', 137, 110],
    ]),
  },
  {
    id: 'daikin-ffa', brand: 'Daikin', name: 'FFA-A9 R32', system: 'mono', type: 'cassette4',
    features: F_FFA, note: 'needsPanel',
    units: units([
      ['FFA25A9', 'RXM25A9', 2.5, 3.2, 6.32, 25, '575/575/260', 1911, 1529],
      ['FFA35A9', 'RXM35A9', 3.4, 4.2, 6.47, 25, '575/575/260', 2083, 1667],
      ['FFA50A9', 'RXM50A8', 5.0, 5.8, 5.90, 27, '575/575/260', 2492, 1994],
      ['FFA60A9', 'RXM60A', 5.7, 7.0, 5.76, 32, '575/575/260', 2947, 2358],
    ]),
    accessories: acc([
      ['BYFQ60CW', 'panel', 356, 285],
      ['BRC7F530', 'irRemote', 242, 194],
      MADOKA,
      ['BRP069C81', 'wifi', 167, 134],
    ]),
  },

  // ═══ DAIKIN · multi-split outdoor ════════════════════════════════════════
  {
    id: 'daikin-sensira-multi-outdoor', brand: 'Daikin', name: 'Sensira Multi', system: 'multiOutdoor', type: 'outdoor',
    badge: 'new', features: ['multiConnect', 'wifiIncluded'],
    units: units([
      ['2MXF40A', null, 4.0, 4.2, null, null, '852/552/350', 1305, 1044],
      ['2MXF50A', null, 5.0, 5.6, null, null, '852/552/350', 1623, 1299],
      ['3MXF52A9', null, 5.2, 6.8, null, null, '973/734/401', 1856, 1485],
      ['3MXF68A9', null, 6.8, 8.6, null, null, '973/734/401', 2127, 1702],
    ]),
  },
  {
    id: 'daikin-mxm-outdoor', brand: 'Daikin', name: 'Multisplit R32 (MXM)', system: 'multiOutdoor', type: 'outdoor',
    features: ['multiConnect'],
    units: units([
      ['2MXM40A9', null, 4.0, 4.2, null, null, '852/552/350', 1813, 1451],
      ['2MXM50A8', null, 5.0, 5.6, null, null, '852/552/350', 2219, 1776],
      ['2MXM68A8', null, 6.8, 8.6, null, null, '974/734/408', 2749, 2200],
      ['3MXM40A8', null, 4.0, 4.6, null, null, '974/734/408', 2023, 1619],
      ['3MXM52A8', null, 5.2, 6.8, null, null, '974/734/408', 2317, 1854],
      ['3MXM68A8', null, 6.8, 8.6, null, null, '974/734/408', 2846, 2277],
      ['4MXM68A8', null, 6.8, 8.6, null, null, '974/734/408', 3028, 2423],
      ['4MXM80A8', null, 8.0, 9.6, null, null, '974/734/408', 3558, 2847],
      ['5MXM90A8', null, 9.0, 10.0, null, null, '974/734/408', 3910, 3128],
    ]),
  },

  // ═══ DAIKIN · multi-split indoor ═════════════════════════════════════════
  {
    id: 'daikin-sensira-multi-indoor', brand: 'Daikin', name: 'Sensira Multi', system: 'multiIndoor', type: 'wall',
    badge: 'new', features: ['multiOnlyMxf', 'quiet', 'standbySaving', 'comfortAirflow', 'timer24'],
    units: units([
      ['CTXF25F', null, 2.5, 2.8, null, 20, '770/286/225', 307, 246],
      ['CTXF35F', null, 3.3, 3.5, null, 20, '770/286/225', 327, 262],
    ]),
  },
  {
    id: 'daikin-perfera2-multi', brand: 'Daikin', name: 'Perfera II R32', system: 'multiIndoor', type: 'wall',
    features: F_PERFERA2.filter(f => f !== 'wifiIncluded'), note: 'multiOnly15',
    units: units([
      ['FTXM20A', null, 2.0, 2.5, 9.47, 19, '804/298/252', 579, 464],
      ['FTXM25A', null, 2.5, 2.8, 9.47, 19, '804/298/252', 603, 483],
      ['FTXM35A', null, 3.5, 4.0, 9.25, 19, '804/298/252', 670, 536],
      ['FTXM42A', null, 4.2, 5.4, 8.11, 21, '804/298/252', 802, 642],
      ['FTXM50A', null, 5.0, 5.8, 7.80, 27, '804/298/252', 890, 712],
      ['FTXM60A', null, 6.0, 7.0, 6.90, 30, '997/298/292', 1071, 857],
      ['FTXM71A', null, 7.1, 8.2, 6.20, 32, '997/298/292', 1284, 1028],
      ['CTXM15A', null, 1.5, null, null, null, '804/298/252', 550, 440],
    ]),
  },
  {
    id: 'daikin-comfora-multi', brand: 'Daikin', name: 'Comfora New R32', system: 'multiIndoor', type: 'wall',
    features: F_COMFORA.filter(f => f !== 'wifiIncluded'),
    units: units([
      ['FTXP20N9', null, 2.0, 2.5, null, 19, '770/286/225', 400, 320],
      ['FTXP25N9', null, 2.5, 3.0, null, 19, '770/286/225', 417, 334],
      ['FTXP35N9', null, 3.5, 4.0, null, 20, '770/286/225', 463, 371],
    ]),
  },
  {
    id: 'daikin-stylish-multi', brand: 'Daikin', name: 'Stylish R32', system: 'multiIndoor', type: 'wall',
    award: 'Good Design Award 2017', features: F_STYLISH.filter(f => f !== 'a3'), note: 'multiOnly15',
    units: units([
      ['FTXA20CW', null, 2.0, 2.5, null, 19, '798/295/189', 908, 727],
      ['FTXA20CS', null, 2.0, 2.5, null, 19, '798/295/189', 1003, 803],
      ['FTXA20CB', null, 2.0, 2.5, null, 19, '798/295/189', 936, 749],
      ['FTXA25CW', null, 2.5, 2.8, null, 19, '798/295/189', 943, 755],
      ['FTXA25CS', null, 2.5, 2.8, null, 19, '798/295/189', 1024, 820],
      ['FTXA25CB', null, 2.5, 2.8, null, 19, '798/295/189', 969, 776],
      ['FTXA35CW', null, 3.4, 4.0, null, 19, '798/295/189', 1088, 871],
      ['FTXA35CS', null, 3.4, 4.0, null, 19, '798/295/189', 1182, 946],
      ['FTXA35CB', null, 3.4, 4.0, null, 19, '798/295/189', 1121, 897],
      ['FTXA42CW', null, 4.2, 5.4, null, 21, '798/295/189', 1290, 1032],
      ['FTXA42CS', null, 4.2, 5.4, null, 21, '798/295/189', 1395, 1116],
      ['FTXA42CB', null, 4.2, 5.4, null, 21, '798/295/189', 1329, 1064],
      ['FTXA50CW', null, 5.0, 5.8, null, 24, '798/295/189', 1356, 1085],
      ['FTXA50CS', null, 5.0, 5.8, null, 24, '798/295/189', 1460, 1168],
      ['FTXA50CB', null, 5.0, 5.8, null, 24, '798/295/189', 1397, 1118],
      ['CTXA15CW', null, 1.5, null, null, 21, '798/295/189', 806, 645],
      ['CTXA15CS', null, 1.5, null, null, 21, '798/295/189', 896, 717],
      ['CTXA15CB', null, 1.5, null, null, 21, '798/295/189', 831, 665],
    ], DAIKIN_COLOURS),
  },
  {
    id: 'daikin-stylish-luxury-multi', brand: 'Daikin', name: 'Stylish R32 Luxury Series', system: 'multiIndoor', type: 'wall',
    badge: 'new', features: F_STYLISH_LUX.filter(f => f !== 'a3'), note: 'multiOnly15',
    units: units([
      ['FTXA20DP', null, 2.0, 2.5, null, 19, '798/295/189', 1306, 1045],
      ['FTXA20DC', null, 2.0, 2.5, null, 19, '798/295/189', 1306, 1045],
      ['FTXA20DG', null, 2.0, 2.5, null, 19, '798/295/189', 1335, 1068],
      ['FTXA20DL', null, 2.0, 2.5, null, 19, '798/295/189', 1335, 1068],
      ['FTXA20DY', null, 2.0, 2.5, null, 19, '798/295/189', 1335, 1068],
      ['FTXA25DP', null, 2.5, 2.8, null, 19, '798/295/189', 1320, 1056],
      ['FTXA25DC', null, 2.5, 2.8, null, 19, '798/295/189', 1320, 1056],
      ['FTXA25DG', null, 2.5, 2.8, null, 19, '798/295/189', 1346, 1077],
      ['FTXA25DL', null, 2.5, 2.8, null, 19, '798/295/189', 1346, 1077],
      ['FTXA25DY', null, 2.5, 2.8, null, 19, '798/295/189', 1346, 1077],
      ['FTXA35DP', null, 3.4, 4.0, null, 19, '798/295/189', 1480, 1184],
      ['FTXA35DC', null, 3.4, 4.0, null, 19, '798/295/189', 1480, 1184],
      ['FTXA35DG', null, 3.4, 4.0, null, 19, '798/295/189', 1513, 1211],
      ['FTXA35DL', null, 3.4, 4.0, null, 19, '798/295/189', 1513, 1211],
      ['FTXA35DY', null, 3.4, 4.0, null, 19, '798/295/189', 1513, 1211],
      ['FTXA42DP', null, 4.2, 5.4, null, 21, '798/295/189', 1683, 1347],
      ['FTXA42DC', null, 4.2, 5.4, null, 21, '798/295/189', 1683, 1347],
      ['FTXA42DG', null, 4.2, 5.4, null, 21, '798/295/189', 1723, 1379],
      ['FTXA42DL', null, 4.2, 5.4, null, 21, '798/295/189', 1723, 1379],
      ['FTXA42DY', null, 4.2, 5.4, null, 21, '798/295/189', 1723, 1379],
      ['FTXA50DP', null, 5.0, 5.8, null, 24, '798/295/189', 1747, 1398],
      ['FTXA50DC', null, 5.0, 5.8, null, 24, '798/295/189', 1747, 1398],
      ['FTXA50DG', null, 5.0, 5.8, null, 24, '798/295/189', 1787, 1430],
      ['FTXA50DL', null, 5.0, 5.8, null, 24, '798/295/189', 1787, 1430],
      ['FTXA50DY', null, 5.0, 5.8, null, 24, '798/295/189', 1787, 1430],
      ['CTXA15DP', null, 1.5, null, null, 21, '798/295/189', 1193, 955],
      ['CTXA15DC', null, 1.5, null, null, 21, '798/295/189', 1193, 955],
      ['CTXA15DG', null, 1.5, null, null, 21, '798/295/189', 1234, 988],
      ['CTXA15DL', null, 1.5, null, null, 21, '798/295/189', 1234, 988],
      ['CTXA15DY', null, 1.5, null, null, 21, '798/295/189', 1234, 988],
    ], DAIKIN_LUXURY),
  },
  {
    id: 'daikin-emura3-multi', brand: 'Daikin', name: 'Emura 3 R32', system: 'multiIndoor', type: 'wall',
    award: 'Red Dot Winner 2022', features: F_EMURA,
    units: units([
      ['FTXJ20AW', null, 2.0, 2.5, null, 19, '900/305/212', 1045, 836],
      ['FTXJ20AS', null, 2.0, 2.5, null, 19, '900/305/212', 1152, 922],
      ['FTXJ20AB', null, 2.0, 2.5, null, 19, '900/305/212', 1076, 861],
      ['FTXJ25AW', null, 2.5, 2.8, null, 19, '900/305/212', 1084, 868],
      ['FTXJ25AS', null, 2.5, 2.8, null, 19, '900/305/212', 1178, 943],
      ['FTXJ25AB', null, 2.5, 2.8, null, 19, '900/305/212', 1116, 893],
      ['FTXJ35AW', null, 3.4, 4.0, null, 19, '900/305/212', 1251, 1001],
      ['FTXJ35AS', null, 3.4, 4.0, null, 19, '900/305/212', 1360, 1088],
      ['FTXJ35AB', null, 3.4, 4.0, null, 19, '900/305/212', 1290, 1032],
      ['FTXJ42AW', null, 4.2, 5.4, null, 21, '900/305/212', 1483, 1187],
      ['FTXJ42AS', null, 4.2, 5.4, null, 21, '900/305/212', 1605, 1284],
      ['FTXJ42AB', null, 4.2, 5.4, null, 21, '900/305/212', 1529, 1224],
      ['FTXJ50AW', null, 5.0, 5.8, null, 24, '900/305/212', 1560, 1248],
      ['FTXJ50AS', null, 5.0, 5.8, null, 24, '900/305/212', 1680, 1344],
      ['FTXJ50AB', null, 5.0, 5.8, null, 24, '900/305/212', 1607, 1286],
    ], EMURA_COLOURS),
  },
  {
    id: 'daikin-perfera-floor-multi', brand: 'Daikin', name: 'Perfera R32', system: 'multiIndoor', type: 'floor',
    features: F_PERFERA_FLOOR.filter(f => f !== 'wifiIncluded' && f !== 'a3'), note: 'cvxmOnly',
    units: units([
      ['FVXM25B', null, 2.4, 3.4, null, 20, '750/600/238', 1153, 923],
      ['FVXM35B', null, 3.4, 4.5, null, 20, '750/600/238', 1311, 1049],
      ['FVXM50B', null, 5.0, 5.8, null, 27, '750/600/238', 1567, 1254],
      ['CVXM20B', null, 2.0, null, null, 22, '750/600/238', 927, 742],
    ]),
  },
  {
    id: 'daikin-ffa-multi', brand: 'Daikin', name: 'FFA-A9 R32', system: 'multiIndoor', type: 'cassette4',
    features: F_FFA, note: 'needsPanel',
    units: units([
      ['FFA25A9', null, 2.5, 3.2, null, 25, '575/575/260', 861, 689],
      ['FFA35A9', null, 3.4, 4.2, null, 25, '575/575/260', 913, 731],
      ['FFA50A9', null, 5.0, 5.8, null, 27, '575/575/260', 935, 748],
      ['FFA60A9', null, 5.7, 7.0, null, 32, '575/575/260', 1080, 864],
    ]),
    accessories: acc([
      ['BYFQ60CW', 'panel', 356, 285],
      ['BRC7F530', 'irRemote', 242, 194],
      MADOKA,
      ['BRP069C81', 'wifi', 167, 134],
    ]),
  },

  // ═══ DAIKIN · ventilation ════════════════════════════════════════════════
  {
    id: 'daikin-vam', brand: 'Daikin', name: 'VAM-FC9 / VAM-J8', system: 'ventilation', type: 'ventilation',
    features: ['ecodesign', 'hepExchanger', 'wiredControl', 'lowNoiseHighEff'],
    units: units([
      ['VAM150FC9', null, null, null, null, 40, '776/285/525', 1748, 1574, { airflow: 150, efficiency: 77 }],
      ['VAM250FC9', null, null, null, null, 43, '776/285/525', 1903, 1713, { airflow: 250, efficiency: 75 }],
      ['VAM350J8', null, null, null, null, 51, '1113/305/886', 2460, 2214, { airflow: 350, efficiency: 85 }],
      ['VAM500J8', null, null, null, null, 54, '1113/305/886', 2646, 2382, { airflow: 500, efficiency: 80 }],
      ['VAM650J8', null, null, null, null, 58, '1354/368/920', 3440, 3096, { airflow: 650, efficiency: 84 }],
      ['VAM800J8', null, null, null, null, 58, '1354/368/1172', 3840, 3456, { airflow: 800, efficiency: 82 }],
      ['VAM1000J8', null, null, null, null, 61, '1354/368/1172', 4644, 4180, { airflow: 1000, efficiency: 80 }],
      ['VAM1500J8', null, null, null, null, 62, '1354/731/1172', 6937, 6244, { airflow: 1500, efficiency: 83 }],
      ['VAM2000J8', null, null, null, null, 65, '1354/731/1172', 8743, 7869, { airflow: 2000, efficiency: 80 }],
    ]),
    accessories: acc([
      MADOKA,
      ['BRC301B61', 'wiredRemote', 249, 200],
    ]),
  },
  {
    id: 'daikin-gsieka', brand: 'Daikin', name: 'GSIEKA', system: 'ventilation', type: 'heater',
    features: ['heaterSimple', 'heaterCold', 'heaterSensors', 'heaterProtection'],
    units: units([
      ['GSIEKA 10009', null, null, null, null, null, null, 998, 899, { power: 0.9, diameter: 100, compatible: 'VAM150FC9' }],
      ['GSIEKA 15018', null, null, null, null, null, null, 1008, 908, { power: 1.8, diameter: 150, compatible: 'VAM250FC9' }],
      ['GSIEKA 20024', null, null, null, null, null, null, 1015, 914, { power: 2.4, diameter: 200, compatible: 'VAM350J8, VAM500J8' }],
      ['GSIEKA 25030', null, null, null, null, null, null, 1088, 980, { power: 3.0, diameter: 250, compatible: 'VAM650J8, VAM800J8, VAM1000J8' }],
      ['GSIEKA 35530', null, null, null, null, null, null, 1098, 989, { power: 3.0, diameter: 355, compatible: 'VAM1500J8, VAM2000J8' }],
    ]),
  },

  // ═══ SAMSUNG · single-split ══════════════════════════════════════════════
  {
    id: 'samsung-windfree-premiere-plus', brand: 'Samsung', name: 'WindFree Premiere+ R32', system: 'mono', type: 'wall',
    badge: 'new', features: F_PREMIERE_PLUS,
    units: units([
      ['AR70H09CAAWNEU', 'AR70H09CAAWXEU', 2.5, 3.2, 9.70, 16, '889/299/230', 1845, 1385],
      ['AR70H12CAAWNEU', 'AR70H12CAAWXEU', 3.5, 4.0, 9.00, 16, '889/299/230', 2047, 1536],
      ['AR70H09CAABNEU', 'AR70H09CAAWXEU', 2.5, 3.2, 9.70, 16, '889/299/230', 1882, 1413],
      ['AR70H12CAABNEU', 'AR70H12CAAWXEU', 3.5, 4.0, 9.00, 16, '889/299/230', 2088, 1567],
    ], SAMSUNG_COLOURS),
  },
  {
    id: 'samsung-windfree-premiere', brand: 'Samsung', name: 'WindFree Premiere R32', system: 'mono', type: 'wall',
    badge: 'new', features: F_PREMIERE,
    units: units([
      ['AR70H07C1AWNEU', 'AR70H07C1AWXEU', 2.0, 2.2, 9.00, 16, '889/299/230', 1574, 1181],
      ['AR70H09C1AWNEU', 'AR70H09C1AWXEU', 2.5, 3.2, 8.80, 16, '889/299/230', 1683, 1263],
      ['AR70H12C1AWNEU', 'AR70H12C1AWXEU', 3.5, 4.0, 8.60, 16, '889/299/230', 1870, 1404],
      ['AR70H15C1AWNEU', 'AR70H15C1AWXEU', 4.3, 4.7, 8.20, 25, '889/299/230', 2357, 1768],
      ['AR70H18C1AWNEU', 'AR70H18C1AWXEU', 5.0, 6.0, 7.20, 25, '1055/299/230', 2876, 2158],
      ['AR70H24C1AWNEU', 'AR70H24C1AWXEU', 6.5, 6.9, 7.00, 27, '1055/299/230', 3800, 2851],
      ['AR70H07C1ABNEU', 'AR70H07C1AWXEU', 2.0, 2.2, 9.00, 16, '889/299/230', 1597, 1199],
      ['AR70H09C1ABNEU', 'AR70H09C1AWXEU', 2.5, 3.2, 8.80, 16, '889/299/230', 1715, 1287],
      ['AR70H12C1ABNEU', 'AR70H12C1AWXEU', 3.5, 4.0, 8.60, 16, '889/299/230', 1906, 1431],
    ], SAMSUNG_COLOURS),
  },
  {
    id: 'samsung-windfree-elite-s2', brand: 'Samsung', name: 'WindFree Elite S2 R32', system: 'mono', type: 'wall',
    features: F_ELITE,
    units: units([
      ['AR70F09CAAWNEU', 'AR70F09CAAWXEU', 2.5, 3.2, 9.50, 16, '889/299/215', 1739, 1305],
      ['AR70F12CAAWNEU', 'AR70F12CAAWXEU', 3.5, 4.0, 8.80, 16, '889/299/215', 1930, 1448],
    ]),
  },
  {
    id: 'samsung-windfree-avant-s2', brand: 'Samsung', name: 'WindFree Avant S2 R32', system: 'mono', type: 'wall',
    features: F_AVANT_S2,
    units: units([
      ['AR70F07C1AWNEU', 'AR70F07C1AWXEU', 2.0, 2.2, 9.00, 16, '889/299/215', 1402, 1052],
      ['AR70F09C1AWNEU', 'AR70F09C1AWXEU', 2.5, 3.2, 8.80, 16, '889/299/215', 1504, 1129],
      ['AR70F12C1AWNEU', 'AR70F12C1AWXEU', 3.5, 4.0, 8.60, 16, '889/299/215', 1671, 1254],
      ['AR70F15C1AWNEU', 'AR70F15C1AWXEU', 4.25, 4.7, 8.00, 25, '889/299/215', 2106, 1580],
      ['AR70F18C1AWNEU', 'AR70F18C1AWXEU', 5.0, 6.0, 7.20, 25, '1055/299/215', 2571, 1929],
      ['AR70F24C1AWNEU', 'AR70F24C1AWXEU', 6.5, 7.4, 7.00, 27, '1055/299/215', 3396, 2547],
      ['AR70F07C1ABNEU', 'AR70F07C1AWXEU', 2.0, 2.2, 9.00, 16, '889/299/215', 1427, 1071],
      ['AR70F09C1ABNEU', 'AR70F09C1AWXEU', 2.5, 3.2, 8.80, 16, '889/299/215', 1531, 1149],
      ['AR70F12C1ABNEU', 'AR70F12C1AWXEU', 3.5, 4.0, 8.60, 16, '889/299/215', 1701, 1277],
    ], SAMSUNG_COLOURS),
  },
  {
    id: 'samsung-windfree-comfort-s2', brand: 'Samsung', name: 'WindFree Comfort S2 R32', system: 'mono', type: 'wall',
    features: F_COMFORT_S2,
    units: units([
      ['AR60F09C1AWNEU', 'AR60F09C1AWXEU', 2.5, 3.2, 7.90, 19, '889/299/215', 1221, 916],
      ['AR60F12C1AWNEU', 'AR60F12C1AWXEU', 3.5, 4.0, 7.60, 19, '889/299/215', 1357, 1019],
      ['AR60F18C1AWNEU', 'AR60F18C1AWXEU', 5.0, 6.0, 7.20, 25, '1055/299/215', 2088, 1567],
      ['AR60F24C1AWNEU', 'AR60F24C1AWXEU', 6.5, 7.4, 7.00, 26, '1055/299/215', 2757, 2069],
    ]),
  },
  {
    id: 'samsung-windfree-comfort-s2-eco', brand: 'Samsung', name: 'WindFree Comfort S2 Eco Special R32', system: 'mono', type: 'wall',
    badge: 'special', features: F_COMFORT_S2, note: 'ecoSpecial',
    units: units([
      ['AR60F09C1AWNEU', null, 2.5, 3.2, null, 19, '889/299/215', 1221, 730.90, { promoGross: 899 }],
      ['AR60F12C1AWNEU', null, 3.5, 4.0, null, 19, '889/299/215', 1357, 812.20, { promoGross: 999 }],
    ]),
  },
  {
    id: 'samsung-ar30-wifi', brand: 'Samsung', name: 'AR30 Wi-Fi R32', system: 'mono', type: 'wall',
    badge: 'new', features: ['smartThings', 'twoWayAir', 'hdFilter', 'goodSleep', 'duraFin'],
    units: units([
      ['AR40H09C1BMNEU', 'AR40H09C1BMXEU', 2.6, 2.9, 6.3, 20, '805/285/194', 809, 607],
      ['AR40H12C1BMNEU', 'AR40H12C1BMXEU', 3.5, 3.8, 6.1, 22, '805/285/194', 897, 673],
    ]),
  },
  {
    id: 'samsung-ar35', brand: 'Samsung', name: 'AR35 R32', system: 'mono', type: 'wall',
    features: ['twoWayAir', 'fastCooling', 'timer24', 'hdFilter', 'duraFin', 'goodSleep'],
    units: units([
      ['AR09TXHQASINEU', 'AR09TXHQASIXEU', 2.6, 2.9, 6.3, 20, '805/285/194', 756, 567],
      ['AR12TXHQASINEU', 'AR12TXHQASIXEU', 3.5, 3.8, 6.1, 22, '805/285/194', 839, 630],
    ]),
  },
  {
    id: 'samsung-windfree-mini-4way', brand: 'Samsung', name: 'WindFree Mini R32', system: 'mono', type: 'cassette4',
    features: [...F_MINI4, 'wifiOptional'], note: 'needsPanel',
    units: units([
      ['AC026RNNDKG/EU', 'AC026RXADKG/EU', 2.6, 3.4, 7.1, 25, '575/575/250', 1637, 1228],
      ['AC035RNNDKG/EU', 'AC035RXADKG/EU', 3.5, 4.0, 7.0, 25, '575/575/250', 1846, 1385],
      ['AC052RNNDKG/EU', 'AC052RXADKG/EU', 5.0, 5.5, 6.7, 29, '575/575/250', 2177, 1633],
      ['AC071RNNDKG/EU', 'AC071RXADKG/EU', 6.8, 7.5, 6.1, 36, '575/575/250', 2788, 2091],
    ]),
    accessories: acc([
      ['PC4SUFMAN', 'panel', 252, 189],
      ['AR-EH03E', 'irRemote', 76, 57],
      ['AR-CH01E', 'solarRemote', 99, 75],
      ['MWR-SH11N', 'wiredTouch', 158, 119],
      ['MIM-H04EN', 'wifiKit', 231, 174],
    ]),
  },
  {
    id: 'samsung-windfree-mini-1way', brand: 'Samsung', name: 'WindFree Mini R32', system: 'mono', type: 'cassette1',
    features: [...F_MINI1, 'wifiOptional'], note: 'needsPanel',
    units: units([
      ['AC026RN1DKG/EU', 'AC026RXADKG/EU', 2.6, 3.4, 6.4, 25, '970/135/410', 1901, 1426],
      ['AC035RN1DKG/EU', 'AC035RXADKG/EU', 3.5, 4.0, 6.2, 25, '970/135/410', 2067, 1551],
    ]),
    accessories: acc([
      ['PC1NWFMAN', 'panel', 273, 205],
      ['AR-EH03E', 'irRemote', 76, 57],
      ['AR-CH01E', 'solarRemote', 99, 75],
      ['MWR-SH11N', 'wiredTouch', 158, 119],
      ['MIM-H04EN', 'wifiKit', 231, 174],
    ]),
  },

  // ═══ SAMSUNG · multi-split outdoor ═══════════════════════════════════════
  {
    id: 'samsung-nasa-outdoor', brand: 'Samsung', name: 'Multisplit R32 NASA', system: 'multiOutdoor', type: 'outdoor',
    features: ['multiConnect'],
    units: units([
      ['AJ040TXJ2KG/EU', null, 4.0, 4.2, null, null, '790/548/285', 1654, 1241],
      ['AJ050TXJ2KG/EU', null, 5.0, 5.6, null, null, '790/548/285', 1899, 1425],
      ['AJ052TXJ3KG/EU', null, 5.2, 6.3, null, null, '880/638/310', 2140, 1605],
      ['AJ068TXJ3KG/EU', null, 6.8, 8.0, null, null, '880/798/310', 2498, 1874],
      ['AJ080TXJ4KG/EU', null, 8.0, 9.3, null, null, '880/798/310', 3296, 2472],
      ['AJ100TXJ5KG/EU', null, 10.0, 12.0, null, null, '940/998/330', 3654, 2741],
    ]),
  },

  // ═══ SAMSUNG · multi-split indoor ════════════════════════════════════════
  {
    id: 'samsung-windfree-premiere-plus-multi', brand: 'Samsung', name: 'WindFree Premiere+ R32', system: 'multiIndoor', type: 'wall',
    badge: 'new', features: F_PREMIERE_PLUS,
    units: units([
      ['AR70H07CAAWNEU', null, 2.0, 2.2, null, 16, '889/299/230', 780, 585],
      ['AR70H09CAAWNEU', null, 2.5, 3.2, null, 16, '889/299/230', 914, 686],
      ['AR70H12CAAWNEU', null, 3.5, 4.0, null, 16, '889/299/230', 1014, 761],
      ['AR70H07CAABNEU', null, 2.0, 2.2, null, 16, '889/299/230', 812, 609],
      ['AR70H09CAABNEU', null, 2.5, 3.2, null, 16, '889/299/230', 951, 714],
      ['AR70H12CAABNEU', null, 3.5, 4.0, null, 16, '889/299/230', 1055, 792],
    ], SAMSUNG_COLOURS),
  },
  {
    id: 'samsung-windfree-premiere-multi', brand: 'Samsung', name: 'WindFree Premiere R32', system: 'multiIndoor', type: 'wall',
    badge: 'new', features: F_PREMIERE,
    units: units([
      ['AR70H07C1AWNEU', null, 2.0, 2.2, null, 16, '889/299/230', 740, 555],
      ['AR70H09C1AWNEU', null, 2.5, 3.2, null, 16, '889/299/230', 806, 605],
      ['AR70H12C1AWNEU', null, 3.5, 4.0, null, 16, '889/299/230', 895, 672],
      ['AR70H18C1AWNEU', null, 5.0, 6.0, null, 25, '1055/299/230', 1377, 1033],
      ['AR70H24C1AWNEU', null, 6.5, 6.9, null, 27, '1055/299/230', 1819, 1365],
      ['AR70H07C1ABNEU', null, 2.0, 2.2, null, 16, '889/299/230', 763, 573],
      ['AR70H09C1ABNEU', null, 2.5, 3.2, null, 16, '889/299/230', 838, 629],
      ['AR70H12C1ABNEU', null, 3.5, 4.0, null, 16, '889/299/230', 931, 699],
    ], SAMSUNG_COLOURS),
  },
  {
    id: 'samsung-windfree-elite-s2-multi', brand: 'Samsung', name: 'WindFree Elite S2 R32', system: 'multiIndoor', type: 'wall',
    features: F_ELITE,
    units: units([
      ['AR70F07CAAWNEU', null, 2.0, 2.2, null, 16, '889/299/215', 735, 552],
      ['AR70F09CAAWNEU', null, 2.5, 3.2, null, 16, '889/299/215', 808, 606],
      ['AR70F12CAAWNEU', null, 3.5, 4.0, null, 16, '889/299/215', 897, 673],
    ]),
  },
  {
    id: 'samsung-windfree-avant-s2-multi', brand: 'Samsung', name: 'WindFree Avant S2 R32', system: 'multiIndoor', type: 'wall',
    features: F_AVANT_S2,
    units: units([
      ['AR70F07C1AWNEU', null, 2.0, 2.2, null, 16, '889/299/215', 616, 462],
      ['AR70F09C1AWNEU', null, 2.5, 3.2, null, 16, '889/299/215', 677, 508],
      ['AR70F12C1AWNEU', null, 3.5, 4.0, null, 16, '889/299/215', 752, 564],
      ['AR70F18C1AWNEU', null, 5.0, 6.0, null, 25, '1055/299/215', 1157, 868],
      ['AR70F24C1AWNEU', null, 6.5, 7.4, null, 25, '1055/299/215', 1528, 1146],
      ['AR70F07C1ABNEU', null, 2.0, 2.2, null, 16, '889/299/215', 641, 481],
      ['AR70F09C1ABNEU', null, 2.5, 3.2, null, 16, '889/299/215', 704, 528],
      ['AR70F12C1ABNEU', null, 3.5, 4.0, null, 16, '889/299/215', 782, 587],
    ], SAMSUNG_COLOURS),
  },
  {
    id: 'samsung-windfree-comfort-s2-multi', brand: 'Samsung', name: 'WindFree Comfort S2 R32', system: 'multiIndoor', type: 'wall',
    features: F_COMFORT_S2,
    units: units([
      ['AR60F07C1AWNEU', null, 2.0, 2.2, null, 19, '820/299/215', 445, 334],
      ['AR60F09C1AWNEU', null, 2.5, 3.2, null, 19, '889/299/215', 488, 366],
      ['AR60F12C1AWNEU', null, 3.5, 4.0, null, 19, '889/299/215', 543, 408],
      ['AR60F18C1AWNEU', null, 5.0, 6.0, null, 25, '1055/299/215', 835, 627],
      ['AR60F24C1AWNEU', null, 6.5, 7.4, null, 26, '1055/299/215', 1103, 828],
    ]),
  },
  {
    id: 'samsung-windfree-mini-4way-multi', brand: 'Samsung', name: 'WindFree Mini R32', system: 'multiIndoor', type: 'cassette4',
    features: F_MINI4, note: 'needsPanel',
    units: units([
      ['AJ016TNNDKG/EU', null, 1.6, 2.0, null, 24, '575/575/250', 628, 471],
      ['AJ020TNNDKG/EU', null, 2.0, 2.2, null, 24, '575/575/250', 656, 492],
      ['AJ026TNNDKG/EU', null, 2.6, 2.9, null, 24, '575/575/250', 723, 543],
      ['AJ035TNNDKG/EU', null, 3.5, 3.8, null, 27, '575/575/250', 824, 618],
      ['AJ052TNNDKG/EU', null, 5.2, 5.6, null, 32, '575/575/250', 961, 721],
    ]),
    accessories: acc([
      ['PC4SUFMAN', 'panel', 252, 189],
      ['AR-EH03E', 'irRemote', 76, 57],
      ['MWR-WG01KN', 'wired', 206, 155],
    ]),
  },
  {
    id: 'samsung-windfree-slimline-multi', brand: 'Samsung', name: 'WindFree Slimline R32', system: 'multiIndoor', type: 'cassette1',
    features: F_MINI1, note: 'needsPanel',
    units: units([
      ['AJ026TN1DKG/EU', null, 2.6, 2.9, null, 26, '970/410/135', 656, 492],
      ['AJ035TN1DKG/EU', null, 3.5, 3.8, null, 30, '970/410/135', 801, 601],
    ]),
    accessories: acc([
      ['PC1NWFMAN', 'panel', 273, 205],
      ['AR-EH03E', 'irRemote', 76, 57],
      ['MWR-WG01KN', 'wired', 206, 155],
    ]),
  },
];

// ── Product photos (public/products, cut out of the supplier catalog) ────
const img = name => `/products/${name}.webp`;
const STYLISH_IMG = { image: img('daikin-stylish-white'), finishImages: { white: img('daikin-stylish-white'), silver: img('daikin-stylish-silver'), black: img('daikin-stylish-black') } };
const LUXURY_IMG = {
  image: img('daikin-stylish-dark-wood'),
  finishImages: {
    lightWood: img('daikin-stylish-light-wood'), blueFabric: img('daikin-stylish-blue-fabric'), greyFabric: img('daikin-stylish-grey-fabric'),
    darkLeather: img('daikin-stylish-dark-leather'), darkWood: img('daikin-stylish-dark-wood'),
  },
};
const EMURA_IMG = { image: img('daikin-emura-white'), finishImages: { white: img('daikin-emura-white'), silver: img('daikin-emura-silver'), black: img('daikin-emura-black') } };
const PREMIERE_IMG = { image: img('samsung-premiere-white'), finishImages: { white: img('samsung-premiere-white'), black: img('samsung-premiere-black') } };
const AVANT_S2_IMG = { image: img('samsung-avant-s2-white'), finishImages: { white: img('samsung-avant-s2-white'), black: img('samsung-avant-s2-black') } };

const IMAGES = {
  'daikin-stylish': STYLISH_IMG,
  'daikin-stylish-luxury': LUXURY_IMG,
  'daikin-emura3': EMURA_IMG,
  'daikin-perfera2': { image: img('daikin-perfera-wall') },
  'daikin-ururu-sarara': { image: img('daikin-ururu-sarara') },
  'daikin-comfora': { image: img('daikin-comfora') },
  'daikin-sensira-f': { image: img('daikin-sensira') },
  'daikin-perfera-floor': { image: img('daikin-perfera-floor') },
  'daikin-fdxm': { image: img('daikin-fdxm') },
  'daikin-fcag': { image: img('daikin-fcag') },
  'daikin-ffa': { image: img('daikin-ffa') },
  'daikin-sensira-multi-outdoor': { image: img('daikin-mxf-outdoor') },
  'daikin-mxm-outdoor': { image: img('daikin-mxm-outdoor') },
  'daikin-sensira-multi-indoor': { image: img('daikin-ctxf') },
  'daikin-perfera2-multi': { image: img('daikin-perfera-wall') },
  'daikin-comfora-multi': { image: img('daikin-comfora') },
  'daikin-stylish-multi': STYLISH_IMG,
  'daikin-stylish-luxury-multi': LUXURY_IMG,
  'daikin-emura3-multi': EMURA_IMG,
  'daikin-perfera-floor-multi': { image: img('daikin-perfera-floor') },
  'daikin-ffa-multi': { image: img('daikin-ffa-multi') },
  'daikin-vam': { image: img('daikin-vam') },
  'daikin-gsieka': { image: img('daikin-gsieka') },
  'samsung-windfree-premiere-plus': PREMIERE_IMG,
  'samsung-windfree-premiere': PREMIERE_IMG,
  'samsung-windfree-elite-s2': { image: img('samsung-elite-s2') },
  'samsung-windfree-avant-s2': AVANT_S2_IMG,
  'samsung-windfree-comfort-s2': { image: img('samsung-comfort-s2') },
  'samsung-windfree-comfort-s2-eco': { image: img('samsung-comfort-s2-eco') },
  'samsung-ar30-wifi': { image: img('samsung-ar30') },
  'samsung-ar35': { image: img('samsung-ar35') },
  'samsung-windfree-mini-4way': { image: img('samsung-mini-4way') },
  'samsung-windfree-mini-1way': { image: img('samsung-mini-1way') },
  'samsung-nasa-outdoor': { image: img('samsung-nasa-outdoor') },
  'samsung-windfree-premiere-plus-multi': PREMIERE_IMG,
  'samsung-windfree-premiere-multi': PREMIERE_IMG,
  'samsung-windfree-elite-s2-multi': { image: img('samsung-elite-s2') },
  'samsung-windfree-avant-s2-multi': AVANT_S2_IMG,
  'samsung-windfree-comfort-s2-multi': { image: img('samsung-comfort-s2') },
  'samsung-windfree-mini-4way-multi': { image: img('samsung-mini-4way-multi') },
  'samsung-windfree-slimline-multi': { image: img('samsung-mini-1way') },
};
for (const s of SERIES) Object.assign(s, IMAGES[s.id]);

// ── Derived helpers ────────────────────────────────────────────────────────
export function unitPrice(item, promoActive = isPromoActive()) {
  const usePromo = promoActive && item.promo != null;
  const net = usePromo ? item.promo : item.list;
  const vat = usePromo && item.promoGross != null ? item.promoGross : gross(net);
  return { net, gross: vat, listGross: gross(item.list), isPromo: usePromo };
}

function range(values) {
  const v = values.filter(x => x != null);
  if (!v.length) return null;
  return [Math.min(...v), Math.max(...v)];
}

export function seriesSummary(series, promoActive = isPromoActive()) {
  const prices = series.units.map(u => unitPrice(u, promoActive));
  const from = prices.reduce((min, p) => (p.gross < min.gross ? p : min), prices[0]);
  return {
    cool: range(series.units.map(u => u.cool)),
    heat: range(series.units.map(u => u.heat)),
    seerMax: range(series.units.map(u => u.seer))?.[1] ?? null,
    noiseMin: range(series.units.map(u => u.noise))?.[0] ?? null,
    airflow: range(series.units.map(u => u.airflow)),
    finishes: [...new Set(series.units.map(u => u.finish).filter(Boolean))],
    priceFrom: from,
    count: series.units.length,
  };
}

export const BRANDS = [...new Set(SERIES.map(s => s.brand))];
export const TOTAL_MODELS = SERIES.reduce((n, s) => n + s.units.length, 0);
