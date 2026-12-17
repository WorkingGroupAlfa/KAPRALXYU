import type { SeedCategory } from '../types.js';

/**
 * Category tree with translated slugs and the temperature-axis position (-100 cooling … 100 heating).
 * Long-form intro/SEO copy is seeded for the main air-conditioning category; the remaining
 * categories receive theirs with the content phase.
 */

type SubcatText = [name: string, slug: string, description: string];

/** Air-conditioning subcategories added for the Daikin & Samsung supplier catalogue (2026). */
function catalogSubcategories(
  rows: Array<{ slug: string; sortOrder: number; sk: SubcatText; en: SubcatText; uk: SubcatText }>,
): SeedCategory[] {
  const t = ([name, slug, description]: SubcatText) => ({
    name,
    slug,
    h1: name,
    metaTitle: name,
    metaDescription: description,
    introHtml: `<p>${description}</p>`,
  });
  return rows.map((r) => ({
    slug: r.slug,
    parentSlug: 'klimatizacie',
    sortOrder: r.sortOrder,
    // German is no longer offered on the site; the DE row only satisfies the seed shape.
    translations: { sk: t(r.sk), en: t(r.en), de: t(r.en), uk: t(r.uk) },
  }));
}

export const categories: SeedCategory[] = [
  {
    slug: 'klimatizacie',
    sortOrder: 10,
    iconKey: 'Snowflake',
    thermalPosition: -90,
    translations: {
      sk: {
        name: 'Klimatizácie',
        slug: 'klimatizacie',
        h1: 'Klimatizácie s montážou',
        metaTitle: 'Klimatizácie s montážou — nástenné, multi-split, mobilné',
        metaDescription:
          'Nástenné a multi-split klimatizácie Daikin a Samsung skladom. Výber podľa m², cena vrátane montáže, certifikovaná montáž na F-plyny po celom Slovensku.',
        introHtml:
          '<p>Klimatizácia je dnes štandardnou súčasťou bytu aj rodinného domu: v lete chladí, v prechodnom období lacno kúri a celoročne filtruje vzduch. Rozhodujúce nie je, ktorá značka má krajší dizajn, ale či výkon zariadenia zodpovedá vašej miestnosti. Poddimenzovaná jednotka beží na plný výkon a hlučí, predimenzovaná sa cyklicky vypína a zle odvlhčuje.</p><p>Preto pri každom modeli uvádzame odporúčanú plochu, chladiaci aj vykurovací výkon, hlučnosť vnútornej jednotky a triedu energetickej účinnosti. Ak si nie ste istí, použite kalkulačku výkonu — potrebuje len plochu, typ miestnosti a úroveň zateplenia. Všetky ceny sú s DPH a pri každom zariadení viete vopred spočítať aj cenu montáže vrátane materiálu.</p>',
        seoFooterHtml:
          '<h2>Ako vybrať klimatizáciu do bytu alebo domu</h2><p>Základným parametrom je chladiaci výkon v kilowattoch. Orientačne platí 100 W na 1 m² pri bežnej výške stropu a priemernom zateplení; podkrovie, veľké presklenie alebo južná orientácia potrebu zvyšujú. Pre spálňu do 20 m² zvyčajne stačí 2,5 kW, pre obývačku 25–35 m² model s výkonom 3,5 kW, pre otvorený priestor 40–50 m² 5 kW. Presnejší výsledok dostanete v našej kalkulačke, ktorá zohľadňuje typ miestnosti aj úroveň zateplenia.</p><h2>Nástenná, multi-split alebo mobilná</h2><p>Nástenná split klimatizácia (jedna vnútorná a jedna vonkajšia jednotka) je najúčinnejšie a najtichšie riešenie pre jednu miestnosť. Multi-split pripája na jednu vonkajšiu jednotku dve až päť vnútorných a hodí sa do bytov, kde na fasádu nemôžete umiestniť viac jednotiek. Mobilná klimatizácia je núdzové riešenie tam, kde montáž nie je možná — je hlučnejšia a spotrebuje viac elektriny.</p><h2>Energetická trieda, SEER a SCOP</h2><p>Trieda A+++ znamená SEER nad 8,5; každý bod SEER navyše zníži ročnú spotrebu na chladenie približne o desatinu. SCOP hovorí o účinnosti vykurovania: pri hodnote 4,6 dostanete z 1 kWh elektriny 4,6 kWh tepla. V slovenských podmienkach sa klimatizácia s vysokým SCOP oplatí ako doplnkové kúrenie od jesene do jari.</p><h2>Montáž a chladivo R32</h2><p>Všetky nami predávané split klimatizácie sú predplnené chladivom R32. Podľa nariadenia EÚ 2024/573 ich smie inštalovať len firma s certifikátom na F-plyny — preto si pri objednávke buď vyberiete montáž od nás, alebo zadáte číslo certifikátu vlastného technika. Montáž trvá jeden pracovný deň a jej cenu vrátane potrubia, konzoly a odvodu kondenzátu vidíte ešte pred objednaním.</p>',
      },
      en: {
        name: 'Air conditioning',
        slug: 'air-conditioning',
        h1: 'Air conditioning with installation',
        metaTitle: 'Air conditioning with installation — wall-mounted, multi-split, portable',
        metaDescription:
          'Daikin and Samsung wall-mounted and multi-split air conditioners in stock. Sizing by m², price including installation, F-gas certified installation across Slovakia.',
        // REVIEW: native check
        introHtml:
          '<p>Air conditioning has become standard in flats and family homes alike: it cools in summer, heats cheaply in spring and autumn and filters the air all year round. What matters is not which brand looks best but whether the capacity matches your room. An undersized unit runs flat out and gets loud; an oversized one short-cycles and dehumidifies poorly.</p><p>That is why every model lists the recommended floor area, cooling and heating capacity, indoor noise level and energy class. If in doubt, use the sizing calculator — it only needs the floor area, room type and insulation level. All prices include VAT, and for every unit you can work out the installation price, materials included, before you order.</p>',
        seoFooterHtml:
          "<h2>How to choose an air conditioner for a flat or house</h2><p>The key parameter is cooling capacity in kilowatts. As a rule of thumb allow 100 W per m² with a standard ceiling height and average insulation; attics, large glazing or a south-facing room need more. A bedroom up to 20 m² usually needs 2.5 kW, a 25–35 m² living room a 3.5 kW model, an open-plan 40–50 m² space 5 kW. Our calculator gives a more precise result by taking room type and insulation into account.</p><h2>Wall-mounted, multi-split or portable</h2><p>A wall-mounted split (one indoor and one outdoor unit) is the most efficient and quietest solution for a single room. A multi-split connects two to five indoor units to one outdoor unit and suits flats where the facade cannot take several units. A portable unit is a fallback where installation is impossible — it is louder and uses more electricity.</p><h2>Energy class, SEER and SCOP</h2><p>Class A+++ means a SEER above 8.5; each extra SEER point cuts annual cooling consumption by roughly a tenth. SCOP describes heating efficiency: at 4.6 you get 4.6 kWh of heat from 1 kWh of electricity. In Slovak conditions a high-SCOP unit pays off as supplementary heating from autumn to spring.</p><h2>Installation and R32 refrigerant</h2><p>All split systems we sell are pre-charged with R32. Under EU Regulation 2024/573 only an F-gas certified company may install them — so at checkout you either book our installation or enter your own technician's certificate number. Installation takes one working day and you see its price, including piping, bracket and condensate drain, before ordering.</p>",
      },
      de: {
        name: 'Klimaanlagen',
        slug: 'klimaanlagen',
        h1: 'Klimaanlagen mit Montage',
        metaTitle: 'Klimaanlagen mit Montage — Wandgeräte, Multi-Split, mobil',
        metaDescription:
          'Wand- und Multi-Split-Klimaanlagen von Daikin und Samsung auf Lager. Auslegung nach m², Preis inklusive Montage, F-Gas-zertifizierte Montage in der ganzen Slowakei.',
        // REVIEW: native check
        introHtml:
          '<p>Eine Klimaanlage gehört heute in Wohnung und Einfamilienhaus zum Standard: Sie kühlt im Sommer, heizt in der Übergangszeit günstig und filtert das ganze Jahr die Luft. Entscheidend ist nicht, welche Marke schöner aussieht, sondern ob die Leistung zu Ihrem Raum passt. Ein zu kleines Gerät läuft auf Volllast und wird laut, ein zu großes taktet und entfeuchtet schlecht.</p><p>Deshalb nennen wir bei jedem Modell die empfohlene Fläche, Kühl- und Heizleistung, den Schallpegel des Innengeräts und die Energieklasse. Im Zweifel nutzen Sie den Leistungsrechner — er braucht nur Fläche, Raumtyp und Dämmstandard. Alle Preise verstehen sich inklusive MwSt., und für jedes Gerät können Sie die Montage inklusive Material vor der Bestellung berechnen.</p>',
        seoFooterHtml:
          '<h2>So wählen Sie die Klimaanlage für Wohnung oder Haus</h2><p>Der Grundparameter ist die Kühlleistung in Kilowatt. Als Faustregel gelten 100 W pro m² bei normaler Raumhöhe und durchschnittlicher Dämmung; Dachgeschoss, große Verglasung oder Südlage erhöhen den Bedarf. Für ein Schlafzimmer bis 20 m² reichen meist 2,5 kW, für ein Wohnzimmer mit 25–35 m² ein Modell mit 3,5 kW, für einen offenen Bereich mit 40–50 m² 5 kW. Genauer rechnet unser Rechner, der Raumtyp und Dämmung berücksichtigt.</p><h2>Wandgerät, Multi-Split oder mobil</h2><p>Ein Wand-Splitgerät (ein Innen- und ein Außengerät) ist die effizienteste und leiseste Lösung für einen Raum. Multi-Split verbindet zwei bis fünf Innengeräte mit einem Außengerät und passt in Wohnungen, deren Fassade nicht mehrere Geräte zulässt. Ein mobiles Gerät ist die Notlösung, wo keine Montage möglich ist — es ist lauter und verbraucht mehr Strom.</p><h2>Energieklasse, SEER und SCOP</h2><p>Klasse A+++ bedeutet einen SEER über 8,5; jeder zusätzliche SEER-Punkt senkt den jährlichen Kühlstromverbrauch um etwa ein Zehntel. SCOP beschreibt die Heizeffizienz: Bei 4,6 erhalten Sie aus 1 kWh Strom 4,6 kWh Wärme. Unter slowakischen Bedingungen lohnt sich ein Gerät mit hohem SCOP als Zusatzheizung von Herbst bis Frühjahr.</p><h2>Montage und Kältemittel R32</h2><p>Alle von uns verkauften Splitgeräte sind mit R32 vorbefüllt. Nach der EU-Verordnung 2024/573 darf sie nur ein F-Gas-zertifizierter Betrieb installieren — daher wählen Sie bei der Bestellung entweder unsere Montage oder geben die Zertifikatsnummer Ihres Technikers an. Die Montage dauert einen Werktag, und den Preis inklusive Leitungen, Konsole und Kondensatablauf sehen Sie schon vor der Bestellung.</p>',
      },
      // REVIEW: native check
      uk: {
        name: 'Кондиціонери',
        slug: 'kondytsionery',
        h1: 'Кондиціонери з монтажем',
        metaTitle: 'Кондиціонери з монтажем — настінні, мульти-спліт, мобільні',
        metaDescription:
          'Настінні та мульти-спліт кондиціонери Daikin і Samsung у наявності. Підбір за м², ціна разом із монтажем, сертифікований монтаж на F-гази по всій Словаччині.',
        introHtml:
          '<p>Кондиціонер сьогодні — стандартна частина квартири й приватного будинку: влітку охолоджує, у міжсезоння дешево обігріває і цілий рік фільтрує повітря. Вирішальним є не те, у якого бренду гарніший дизайн, а чи відповідає потужність пристрою вашій кімнаті. Недостатньо потужний блок працює на максимумі й шумить, надто потужний — циклічно вимикається і погано осушує повітря.</p><p>Тому для кожної моделі ми вказуємо рекомендовану площу, потужність охолодження та обігріву, рівень шуму внутрішнього блоку і клас енергоефективності. Якщо сумніваєтеся, скористайтеся калькулятором потужності — йому потрібні лише площа, тип приміщення та рівень утеплення. Усі ціни наведено з ПДВ, і для кожного пристрою ви можете заздалегідь порахувати вартість монтажу разом із матеріалом.</p>',
        seoFooterHtml:
          '<h2>Як обрати кондиціонер у квартиру або будинок</h2><p>Основний параметр — потужність охолодження у кіловатах. Орієнтовно це 100 Вт на 1 м² за звичайної висоти стелі та середнього утеплення; мансарда, велике засклення чи південна орієнтація потребу підвищують. Для спальні до 20 м² зазвичай достатньо 2,5 кВт, для вітальні 25–35 м² — моделі на 3,5 кВт, для відкритого простору 40–50 м² — 5 кВт. Точніший результат дасть наш калькулятор, який враховує тип приміщення та рівень утеплення.</p><h2>Настінний, мульти-спліт чи мобільний</h2><p>Настінний спліт-кондиціонер (один внутрішній і один зовнішній блок) — найефективніше й найтихіше рішення для однієї кімнати. Мульти-спліт під’єднує до одного зовнішнього блоку від двох до п’яти внутрішніх і підходить для квартир, де на фасад не можна винести кілька блоків. Мобільний кондиціонер — аварійний варіант там, де монтаж неможливий: він гучніший і споживає більше електроенергії.</p><h2>Клас енергоефективності, SEER і SCOP</h2><p>Клас A+++ означає SEER понад 8,5; кожен додатковий бал SEER знижує річне споживання на охолодження приблизно на десяту частину. SCOP описує ефективність обігріву: за значення 4,6 з 1 кВт·год електроенергії ви отримуєте 4,6 кВт·год тепла. У словацьких умовах кондиціонер із високим SCOP вигідний як додаткове опалення з осені до весни.</p><h2>Монтаж і холодоагент R32</h2><p>Усі спліт-кондиціонери, які ми продаємо, заправлені холодоагентом R32. Згідно з регламентом ЄС 2024/573 встановлювати їх може лише компанія із сертифікатом на F-гази — тому під час замовлення ви або обираєте монтаж від нас, або вказуєте номер сертифіката власного техніка. Монтаж триває один робочий день, а його вартість разом із трубопроводом, кронштейном і відведенням конденсату ви бачите ще до оформлення замовлення.</p>',
      },
    },
    faq: [
      {
        question: {
          sk: 'Aký výkon klimatizácie potrebujem na 25 m²?',
          en: 'What capacity do I need for a 25 m² room?',
          de: 'Welche Leistung brauche ich für 25 m²?',
          uk: 'Яка потужність кондиціонера потрібна на 25 м²?',
        },
        answer: {
          sk: 'Pre bežne zateplenú miestnosť 25 m² so stropom do 2,7 m odporúčame 2,5–3,5 kW. Pri južnej orientácii, veľkých oknách alebo podkroví voľte 3,5 kW. Presný výsledok dostanete v kalkulačke na hlavnej stránke.',
          en: 'For a normally insulated 25 m² room with a ceiling up to 2.7 m we recommend 2.5–3.5 kW. Choose 3.5 kW for south-facing rooms, large windows or attics. The calculator on the home page gives an exact figure.',
          de: 'Für einen normal gedämmten Raum mit 25 m² und bis 2,7 m Raumhöhe empfehlen wir 2,5–3,5 kW. Bei Südlage, großen Fenstern oder Dachgeschoss wählen Sie 3,5 kW. Das genaue Ergebnis liefert der Rechner auf der Startseite.',
          uk: 'Для звичайно утепленої кімнати 25 м² зі стелею до 2,7 м рекомендуємо 2,5–3,5 кВт. За південної орієнтації, великих вікон або мансарди обирайте 3,5 кВт. Точний результат дасть калькулятор на головній сторінці.',
        },
      },
      {
        question: {
          sk: 'Môžem si klimatizáciu namontovať sám?',
          en: 'Can I install the air conditioner myself?',
          de: 'Kann ich die Klimaanlage selbst montieren?',
          uk: 'Чи можу я встановити кондиціонер самостійно?',
        },
        answer: {
          sk: 'Nie. Split klimatizácie sú predplnené chladivom R32 a podľa nariadenia EÚ 2024/573 ich smie uviesť do prevádzky len technik s certifikátom na F-plyny. Neodborná montáž navyše ruší záruku výrobcu.',
          en: 'No. Split systems are pre-charged with R32 and under EU Regulation 2024/573 only an F-gas certified technician may commission them. Unqualified installation also voids the manufacturer warranty.',
          de: 'Nein. Splitgeräte sind mit R32 vorbefüllt und dürfen nach der EU-Verordnung 2024/573 nur von einem F-Gas-zertifizierten Techniker in Betrieb genommen werden. Eine unsachgemäße Montage lässt zudem die Herstellergarantie erlöschen.',
          uk: 'Ні. Спліт-кондиціонери заправлені холодоагентом R32, і згідно з регламентом ЄС 2024/573 вводити їх в експлуатацію може лише технік із сертифікатом на F-гази. До того ж непрофесійний монтаж скасовує гарантію виробника.',
        },
      },
      {
        question: {
          sk: 'Koľko stojí montáž nástennej klimatizácie?',
          en: 'How much does installing a wall-mounted unit cost?',
          de: 'Was kostet die Montage eines Wandgeräts?',
          uk: 'Скільки коштує монтаж настінного кондиціонера?',
        },
        answer: {
          sk: 'Štandardná montáž s potrubím do 3 m stojí 320 € s DPH; materiál (potrubie, konzola, odvod kondenzátu) približne 95 €. Dlhšia trasa alebo práca vo výške sa účtuje podľa cenníka, ktorý vidíte v kalkulačke „Cena s montážou“ pri každom produkte.',
          en: 'A standard installation with up to 3 m of piping costs €320 incl. VAT; materials (piping, bracket, condensate drain) about €95. Longer runs or work at height are priced per the list shown in the “Price with installation” calculator on every product page.',
          de: 'Eine Standardmontage mit bis zu 3 m Leitung kostet 320 € inkl. MwSt.; Material (Leitungen, Konsole, Kondensatablauf) etwa 95 €. Längere Strecken oder Arbeiten in der Höhe werden nach der Preisliste berechnet, die Sie im Rechner „Preis mit Montage“ bei jedem Produkt sehen.',
          uk: 'Стандартний монтаж із трубопроводом до 3 м коштує 320 € з ПДВ; матеріал (трубопровід, кронштейн, відведення конденсату) — приблизно 95 €. Довша траса або робота на висоті рахується за прайсом, який ви бачите в калькуляторі «Ціна з монтажем» біля кожного товару.',
        },
      },
      {
        question: {
          sk: 'Dá sa klimatizáciou aj kúriť?',
          en: 'Can I heat with an air conditioner?',
          de: 'Kann ich mit der Klimaanlage auch heizen?',
          uk: 'Чи можна кондиціонером опалювати?',
        },
        answer: {
          sk: 'Áno. Všetky ponúkané modely sú tepelné čerpadlá vzduch–vzduch a kúria účinne do vonkajšej teploty −15 °C, vybrané modely do −25 °C. Pri SCOP 4,6 zaplatíte za teplo približne štvrtinu oproti priamemu elektrickému kúreniu.',
          en: 'Yes. All models offered are air-to-air heat pumps and heat efficiently down to −15 °C outdoors, selected models to −25 °C. At SCOP 4.6 heat costs roughly a quarter of direct electric heating.',
          de: 'Ja. Alle angebotenen Modelle sind Luft-Luft-Wärmepumpen und heizen effizient bis −15 °C Außentemperatur, ausgewählte Modelle bis −25 °C. Bei SCOP 4,6 kostet die Wärme etwa ein Viertel gegenüber direkter Elektroheizung.',
          uk: 'Так. Усі запропоновані моделі — це теплові насоси повітря–повітря, вони ефективно обігрівають до зовнішньої температури −15 °C, окремі моделі — до −25 °C. За SCOP 4,6 тепло коштуватиме приблизно вчетверо дешевше, ніж пряме електричне опалення.',
        },
      },
      {
        question: {
          sk: 'Aká je záruka a čo servis?',
          en: 'What warranty and service do I get?',
          de: 'Wie lang ist die Garantie und wie läuft der Service?',
          uk: 'Яка гарантія та як щодо сервісу?',
        },
        answer: {
          sk: 'Zákonná záruka pre spotrebiteľov je 24 mesiacov; Daikin poskytuje pri montáži certifikovanou firmou predĺženú záruku až 5 rokov, Samsung 3 roky. Servisný výjazd v našej servisnej zóne zabezpečíme do 48 hodín.',
          en: 'The statutory consumer warranty is 24 months; Daikin extends it to up to 5 years and Samsung to 3 years when a certified company installs the unit. In our service area we arrange a service visit within 48 hours.',
          de: 'Die gesetzliche Gewährleistung für Verbraucher beträgt 24 Monate; Daikin und Samsung verlängern sie bei Montage durch einen zertifizierten Betrieb auf bis zu 5 Jahre. In unserem Servicegebiet organisieren wir einen Serviceeinsatz innerhalb von 48 Stunden.',
          uk: 'Законна гарантія для споживачів — 24 місяці; за монтажу сертифікованою компанією Daikin надає продовжену гарантію до 5 років, Samsung — 3 роки. Виїзд сервісу в нашій сервісній зоні забезпечуємо протягом 48 годин.',
        },
      },
    ],
  },
  {
    slug: 'nastenne-klimatizacie',
    parentSlug: 'klimatizacie',
    sortOrder: 11,
    thermalPosition: -90,
    translations: {
      sk: {
        name: 'Nástenné klimatizácie',
        slug: 'nastenne',
        h1: 'Nástenné klimatizácie',
        metaTitle: 'Nástenné klimatizácie — split systémy 2,5 až 7 kW',
        metaDescription:
          'Nástenné split klimatizácie 2,5–7 kW pre miestnosti 15–70 m². Daikin Stylish, Emura, Perfera, Comfora, Sensira a Samsung WindFree. Cena podľa katalógu 2026.',
      },
      en: {
        name: 'Wall-mounted air conditioners',
        slug: 'wall-mounted',
        h1: 'Wall-mounted air conditioners',
        metaTitle: 'Wall-mounted air conditioners — split systems 2.5 to 7 kW',
        metaDescription:
          'Wall-mounted split air conditioners 2.5–7 kW for rooms of 15–70 m². Daikin Stylish, Emura, Perfera, Comfora, Sensira and Samsung WindFree. 2026 catalogue prices.',
      },
      de: {
        name: 'Wandgeräte',
        slug: 'wandgeraete',
        h1: 'Wand-Klimageräte',
        metaTitle: 'Wand-Klimageräte — Splitanlagen 2,5 bis 7 kW',
        metaDescription:
          'Wand-Split-Klimageräte 2,5–7 kW für Räume von 15–70 m². Daikin und Samsung WindFree. Auf Lager, Preis mit Montage.',
      },
      // REVIEW: native check
      uk: {
        name: 'Настінні кондиціонери',
        slug: 'nastinni',
        h1: 'Настінні кондиціонери',
        metaTitle: 'Настінні кондиціонери — спліт-системи від 2,5 до 7 кВт',
        metaDescription:
          'Настінні спліт-кондиціонери 2,5–7 кВт для приміщень 15–70 м². Daikin Stylish, Emura, Perfera, Comfora, Sensira і Samsung WindFree. Ціни за каталогом 2026.',
      },
    },
  },
  ...catalogSubcategories([
    {
      slug: 'parapetne-klimatizacie',
      sortOrder: 13,
      sk: ['Parapetné klimatizácie', 'parapetne', 'Parapetné (podlahové) klimatizačné jednotky Daikin Perfera s vykurovaním a chladením.'],
      en: ['Floor-standing consoles', 'floor-console', 'Daikin Perfera floor-standing console units for heating and cooling.'],
      uk: ['Підлогові кондиціонери', 'pidlohovi', 'Підлогові (парапетні) блоки Daikin Perfera для обігріву та охолодження.'],
    },
    {
      slug: 'kazetove-klimatizacie',
      sortOrder: 14,
      sk: ['Kazetové klimatizácie', 'kazetove', 'Stropné kazetové jednotky Daikin a Samsung WindFree — 1-cestné, 4-cestné a s kruhovým výfukom.'],
      en: ['Cassette units', 'cassette', 'Daikin and Samsung WindFree ceiling cassettes — 1-way, 4-way and round-flow.'],
      uk: ['Касетні кондиціонери', 'kasetni', 'Стельові касетні блоки Daikin і Samsung WindFree — 1-, 4-потокові та з круговим потоком.'],
    },
    {
      slug: 'kanalove-klimatizacie',
      sortOrder: 15,
      sk: ['Kanálové klimatizácie', 'kanalove', 'Kanálové jednotky Daikin skryté v podhľade, s rozvodom vzduchu do viacerých miestností.'],
      en: ['Ducted units', 'ducted', 'Daikin ducted units concealed in the ceiling, distributing air to several rooms.'],
      uk: ['Канальні кондиціонери', 'kanalni', 'Канальні блоки Daikin, приховані в стелі, з розподілом повітря по кількох кімнатах.'],
    },
    {
      slug: 'multisplit-klimatizacie',
      sortOrder: 16,
      sk: ['Multisplit systémy', 'multisplit', 'Vonkajšie multisplit jednotky a kompatibilné vnútorné jednotky Daikin a Samsung — viac miestností na jednu vonkajšiu jednotku.'],
      en: ['Multi-split systems', 'multi-split', 'Daikin and Samsung multi-split outdoor units and compatible indoor units — several rooms on one outdoor unit.'],
      uk: ['Мульти-спліт системи', 'multy-split', 'Зовнішні мульти-спліт блоки та сумісні внутрішні блоки Daikin і Samsung — кілька кімнат на один зовнішній блок.'],
    },
  ]),
  {
    slug: 'mobilne-klimatizacie',
    parentSlug: 'klimatizacie',
    sortOrder: 12,
    thermalPosition: -70,
    translations: {
      sk: {
        name: 'Mobilné klimatizácie',
        slug: 'mobilne',
        h1: 'Mobilné klimatizácie',
        metaTitle: 'Mobilné klimatizácie bez montáže',
        metaDescription:
          'Mobilné klimatizácie do 3,5 kW pre byty, kde nie je možná montáž vonkajšej jednotky.',
      },
      en: {
        name: 'Portable air conditioners',
        slug: 'portable',
        h1: 'Portable air conditioners',
        metaTitle: 'Portable air conditioners, no installation',
        metaDescription:
          'Portable air conditioners up to 3.5 kW for flats where an outdoor unit cannot be installed.',
      },
      de: {
        name: 'Mobile Klimageräte',
        slug: 'mobil',
        h1: 'Mobile Klimageräte',
        metaTitle: 'Mobile Klimageräte ohne Montage',
        metaDescription:
          'Mobile Klimageräte bis 3,5 kW für Wohnungen, in denen kein Außengerät montiert werden kann.',
      },
      // REVIEW: native check
      uk: {
        name: 'Мобільні кондиціонери',
        slug: 'mobilni',
        h1: 'Мобільні кондиціонери',
        metaTitle: 'Мобільні кондиціонери без монтажу',
        metaDescription:
          'Мобільні кондиціонери до 3,5 кВт для квартир, де неможливо встановити зовнішній блок.',
      },
    },
  },
  {
    slug: 'tepelne-cerpadla',
    sortOrder: 20,
    iconKey: 'Thermometer',
    thermalPosition: -10,
    translations: {
      sk: {
        name: 'Tepelné čerpadlá',
        slug: 'tepelne-cerpadla',
        h1: 'Tepelné čerpadlá vzduch–voda a vzduch–vzduch',
        metaTitle: 'Tepelné čerpadlá vzduch–voda s montážou',
        metaDescription:
          'Tepelné čerpadlá Daikin Altherma pre rodinné domy 100–250 m². Návrh výkonu, montáž certifikovanou firmou, podklady k dotácii.',
      },
      en: {
        name: 'Heat pumps',
        slug: 'heat-pumps',
        h1: 'Air-to-water and air-to-air heat pumps',
        metaTitle: 'Air-to-water heat pumps with installation',
        metaDescription:
          'Daikin Altherma heat pumps for family homes of 100–250 m². Capacity design, certified installation, subsidy paperwork.',
      },
      de: {
        name: 'Wärmepumpen',
        slug: 'waermepumpen',
        h1: 'Luft-Wasser- und Luft-Luft-Wärmepumpen',
        metaTitle: 'Luft-Wasser-Wärmepumpen mit Montage',
        metaDescription:
          'Wärmepumpen Daikin Altherma für Einfamilienhäuser mit 100–250 m². Leistungsauslegung, zertifizierte Montage, Förderunterlagen.',
      },
      // REVIEW: native check
      uk: {
        name: 'Теплові насоси',
        slug: 'teplovi-nasosy',
        h1: 'Теплові насоси повітря–вода та повітря–повітря',
        metaTitle: 'Теплові насоси повітря–вода з монтажем',
        metaDescription:
          'Теплові насоси Daikin Altherma для приватних будинків 100–250 м². Розрахунок потужності, монтаж сертифікованою компанією.',
      },
    },
  },
  {
    slug: 'vetranie-rekuperacia',
    sortOrder: 30,
    iconKey: 'Wind',
    thermalPosition: 10,
    translations: {
      sk: {
        name: 'Vetranie a rekuperácia',
        slug: 'vetranie-a-rekuperacia',
        h1: 'Vetranie a rekuperácia',
        metaTitle: 'Rekuperačné jednotky a vetranie',
        metaDescription:
          'Lokálne a centrálne rekuperačné jednotky pre byty a domy. Čerstvý vzduch bez tepelných strát.',
      },
      en: {
        name: 'Ventilation and heat recovery',
        slug: 'ventilation-and-heat-recovery',
        h1: 'Ventilation and heat recovery',
        metaTitle: 'Heat recovery ventilation units',
        metaDescription:
          'Decentralised and central heat recovery units for flats and houses. Fresh air without heat loss.',
      },
      de: {
        name: 'Lüftung und Wärmerückgewinnung',
        slug: 'lueftung-und-waermerueckgewinnung',
        h1: 'Lüftung und Wärmerückgewinnung',
        metaTitle: 'Lüftungsgeräte mit Wärmerückgewinnung',
        metaDescription:
          'Dezentrale und zentrale Lüftungsgeräte mit Wärmerückgewinnung für Wohnung und Haus. Frische Luft ohne Wärmeverlust.',
      },
      // REVIEW: native check
      uk: {
        name: 'Вентиляція та рекуперація',
        slug: 'ventylyatsiya-ta-rekuperatsiya',
        h1: 'Вентиляція та рекуперація',
        metaTitle: 'Рекуператори та вентиляція',
        metaDescription:
          'Локальні та централізовані рекуператори для квартир і будинків. Свіже повітря без тепловтрат.',
      },
    },
  },
  {
    slug: 'vykurovanie',
    sortOrder: 40,
    iconKey: 'Flame',
    thermalPosition: 70,
    translations: {
      sk: {
        name: 'Vykurovanie',
        slug: 'vykurovanie',
        h1: 'Elektrické vykurovanie',
        metaTitle: 'Elektrokotly, infrapanely a konvektory',
        metaDescription:
          'Elektrokotly, infračervené panely, konvektory a podlahové kúrenie s presnou reguláciou.',
      },
      en: {
        name: 'Heating',
        slug: 'heating',
        h1: 'Electric heating',
        metaTitle: 'Electric boilers, infrared panels and convectors',
        metaDescription:
          'Electric boilers, infrared panels, convectors and underfloor heating with precise control.',
      },
      de: {
        name: 'Heizung',
        slug: 'heizung',
        h1: 'Elektrische Heizung',
        metaTitle: 'Elektrokessel, Infrarotpaneele und Konvektoren',
        metaDescription:
          'Elektrokessel, Infrarotpaneele, Konvektoren und Fußbodenheizung mit präziser Regelung.',
      },
      // REVIEW: native check
      uk: {
        name: 'Опалення',
        slug: 'opalennya',
        h1: 'Електричне опалення',
        metaTitle: 'Електрокотли, інфрачервоні панелі та конвектори',
        metaDescription:
          'Електрокотли, інфрачервоні панелі, конвектори та тепла підлога з точним регулюванням.',
      },
    },
  },
  {
    slug: 'ohrievace-vody',
    sortOrder: 50,
    iconKey: 'Droplets',
    thermalPosition: 90,
    translations: {
      sk: {
        name: 'Ohrievače vody',
        slug: 'ohrievace-vody',
        h1: 'Ohrievače vody',
        metaTitle: 'Bojlery a prietokové ohrievače vody',
        metaDescription: 'Zásobníkové bojlery 50–200 l a prietokové ohrievače pre byty a domy.',
      },
      en: {
        name: 'Water heaters',
        slug: 'water-heaters',
        h1: 'Water heaters',
        metaTitle: 'Storage and instantaneous water heaters',
        metaDescription:
          'Storage water heaters 50–200 l and instantaneous heaters for flats and houses.',
      },
      de: {
        name: 'Warmwasserbereiter',
        slug: 'warmwasserbereiter',
        h1: 'Warmwasserbereiter',
        metaTitle: 'Boiler und Durchlauferhitzer',
        metaDescription: 'Speicher-Boiler 50–200 l und Durchlauferhitzer für Wohnung und Haus.',
      },
      // REVIEW: native check
      uk: {
        name: 'Водонагрівачі',
        slug: 'vodonahrivachi',
        h1: 'Водонагрівачі',
        metaTitle: 'Бойлери та проточні водонагрівачі',
        metaDescription:
          'Накопичувальні бойлери 50–200 л і проточні водонагрівачі для квартир і будинків.',
      },
    },
  },
  {
    slug: 'prislusenstvo',
    sortOrder: 60,
    iconKey: 'Wrench',
    translations: {
      sk: {
        name: 'Príslušenstvo',
        slug: 'prislusenstvo',
        h1: 'Príslušenstvo ku klimatizáciám',
        metaTitle: 'Príslušenstvo — konzoly, potrubie, izolácia, wifi moduly',
        metaDescription:
          'Konzoly, medené potrubie, izolácia, odvod kondenzátu, wifi moduly a filtre pre klimatizácie a tepelné čerpadlá.',
      },
      en: {
        name: 'Accessories',
        slug: 'accessories',
        h1: 'Air-conditioning accessories',
        metaTitle: 'Accessories — brackets, piping, insulation, wifi modules',
        metaDescription:
          'Brackets, copper piping, insulation, condensate drainage, wifi modules and filters for air conditioners and heat pumps.',
      },
      de: {
        name: 'Zubehör',
        slug: 'zubehoer',
        h1: 'Zubehör für Klimaanlagen',
        metaTitle: 'Zubehör — Konsolen, Leitungen, Isolierung, WLAN-Module',
        metaDescription:
          'Konsolen, Kupferleitungen, Isolierung, Kondensatablauf, WLAN-Module und Filter für Klimaanlagen und Wärmepumpen.',
      },
      // REVIEW: native check
      uk: {
        name: 'Аксесуари',
        slug: 'aksesuary',
        h1: 'Аксесуари до кондиціонерів',
        metaTitle: 'Аксесуари — кронштейни, трубопровід, ізоляція, Wi-Fi модулі',
        metaDescription:
          'Кронштейни, мідний трубопровід, ізоляція, відведення конденсату, Wi-Fi модулі та фільтри для кондиціонерів і теплових насосів.',
      },
    },
  },
  {
    slug: 'sluzby',
    sortOrder: 70,
    iconKey: 'HardHat',
    translations: {
      sk: {
        name: 'Služby',
        slug: 'sluzby',
        h1: 'Montáž, servis a čistenie',
        metaTitle: 'Montáž a servis klimatizácií — certifikovaná firma',
        metaDescription:
          'Montáž klimatizácií a tepelných čerpadiel certifikovanými technikmi, pravidelný servis, čistenie a výjazd na zameranie.',
      },
      en: {
        name: 'Services',
        slug: 'services',
        h1: 'Installation, service and cleaning',
        metaTitle: 'Air-conditioning installation and service — certified company',
        metaDescription:
          'Installation of air conditioners and heat pumps by certified technicians, regular service, cleaning and site surveys.',
      },
      de: {
        name: 'Dienstleistungen',
        slug: 'leistungen',
        h1: 'Montage, Service und Reinigung',
        metaTitle: 'Montage und Service von Klimaanlagen — zertifizierter Betrieb',
        metaDescription:
          'Montage von Klimaanlagen und Wärmepumpen durch zertifizierte Techniker, regelmäßiger Service, Reinigung und Aufmaß vor Ort.',
      },
      // REVIEW: native check
      uk: {
        name: 'Послуги',
        slug: 'posluhy',
        h1: 'Монтаж, сервіс і чищення',
        metaTitle: 'Монтаж і сервіс кондиціонерів — сертифікована компанія',
        metaDescription:
          'Монтаж кондиціонерів і теплових насосів сертифікованими техніками, регулярний сервіс, чищення та виїзд на заміри.',
      },
    },
  },
];
