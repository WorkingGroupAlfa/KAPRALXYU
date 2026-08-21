import type { L10n } from '../types.js';
import { guidesMore } from './guides-more.js';
import { guideTranslationsUk } from './guides-uk.js';

/**
 * Guides (Page.template = GUIDE). Three articles seeded now; the content phase adds the rest of
 * the eight planned titles. bodyHtml is trusted editorial HTML (rendered as-is).
 */
export interface GuideTranslation {
  title: string;
  slug: string;
  excerpt: string;
  bodyHtml: string;
  metaTitle: string;
  metaDescription: string;
}

/** Authored guide: SK/EN/DE are written inline, the Ukrainian copy is merged from guides-uk.ts. */
export interface SeedGuideSource {
  key: string;
  relatedCategoryKey: string;
  publishedAt: Date;
  translations: Record<'sk' | 'en' | 'de', GuideTranslation>;
  faq?: Array<{ question: L10n; answer: L10n }>;
}

export interface SeedGuide extends Omit<SeedGuideSource, 'translations'> {
  translations: Record<'sk' | 'en' | 'de' | 'uk', GuideTranslation>;
}

const guidesBase: SeedGuideSource[] = [
  {
    key: 'guide-choose-ac-by-m2',
    relatedCategoryKey: 'klimatizacie',
    publishedAt: new Date('2026-06-02T08:00:00Z'),
    translations: {
      sk: {
        title: 'Ako vybrať klimatizáciu podľa m²',
        slug: 'ako-vybrat-klimatizaciu-podla-m2',
        excerpt:
          'Orientačné pravidlo 100 W na m², kedy ho zvýšiť a prečo je predimenzovaná jednotka rovnako zlá ako slabá.',
        metaTitle: 'Ako vybrať klimatizáciu podľa m² — výkon v kW na plochu miestnosti',
        metaDescription:
          'Koľko kW potrebuje klimatizácia na 20, 30 alebo 50 m²? Jednoduché pravidlo, korekcie na zateplenie a orientáciu, a prečo väčšia jednotka nie je lepšia.',
        bodyHtml:
          '<p>Najčastejšia chyba pri kúpe klimatizácie nie je zlá značka, ale zlý výkon. Poddimenzovaná jednotka beží celý deň na maximum, hlučí a nestíha. Predimenzovaná sa každých pár minút zapína a vypína, zle odvlhčuje a v miestnosti je „studeno a vlhko“ namiesto príjemne. Výkon preto vyberajte podľa miestnosti, nie podľa ceny.</p><h2>Základné pravidlo: 100 W na 1 m²</h2><p>Pre bežnú miestnosť so stropom do 2,7 m, priemerným zateplením a jedným-dvomi oknami počítajte 100 W chladiaceho výkonu na meter štvorcový. Spálňa 18 m² → 1,8 kW, teda najmenší model 2,5 kW. Obývačka 30 m² → 3,0 kW, teda model 3,5 kW. Otvorený priestor s kuchyňou 45 m² → 4,5 kW, teda 5,0 kW.</p><h2>Kedy pravidlo upraviť</h2><ul><li><strong>Novostavba alebo dobre zateplený dom:</strong> stačí 80 W/m².</li><li><strong>Nezateplený panelák alebo starší dom:</strong> počítajte 120–130 W/m².</li><li><strong>Podkrovie:</strong> strecha sa v lete prehrieva; pridajte 30 %.</li><li><strong>Južná alebo západná orientácia, veľké presklenie:</strong> pridajte 10–20 %.</li><li><strong>Kancelária s počítačmi, viac ľudí:</strong> pridajte približne 100 W na osobu nad dvoch a 15 % na techniku.</li></ul><h2>Príklad</h2><p>Obývačka 28 m² v zateplenom dome, okná na juh: 28 × 100 W = 2,8 kW, plus 10 % za orientáciu = 3,1 kW. Vhodný model je 3,5 kW — má rezervu na horúce dni a v miernom počasí ho invertor stiahne na zlomok výkonu.</p><h2>Prečo nie „radšej väčšiu“</h2><p>Invertorová klimatizácia je najúčinnejšia, keď beží dlho na čiastočný výkon. Príliš silná jednotka dosiahne nastavenú teplotu rýchlo, vypne sa a vzduch stihne odvlhčiť len minimálne. Výsledkom je vyššia spotreba a horší komfort. Ak váhate medzi dvoma výkonmi a rozdiel je do 15 %, siahnite po menšom.</p><p>Presnejší výsledok pre vašu miestnosť dostanete v kalkulačke výkonu na hlavnej stránke — stačí plocha, typ miestnosti a úroveň zateplenia.</p>',
      },
      en: {
        title: 'How to size an air conditioner by floor area',
        slug: 'how-to-size-an-air-conditioner-by-floor-area',
        excerpt:
          'The 100 W per m² rule of thumb, when to raise it, and why an oversized unit is as bad as a weak one.',
        metaTitle: 'How to size an air conditioner by m² — kW per room area',
        metaDescription:
          'How many kW does a 20, 30 or 50 m² room need? A simple rule, corrections for insulation and orientation, and why bigger is not better.',
        bodyHtml:
          '<p>The most common mistake when buying an air conditioner is not the wrong brand but the wrong capacity. An undersized unit runs flat out all day, gets loud and never catches up. An oversized one switches on and off every few minutes, dehumidifies poorly and the room feels “cold and clammy” instead of comfortable. Choose capacity by the room, not by the price.</p><h2>The basic rule: 100 W per m²</h2><p>For a typical room with a ceiling up to 2.7 m, average insulation and one or two windows, allow 100 W of cooling per square metre. An 18 m² bedroom → 1.8 kW, i.e. the smallest 2.5 kW model. A 30 m² living room → 3.0 kW, i.e. a 3.5 kW model. A 45 m² open-plan space with kitchen → 4.5 kW, i.e. 5.0 kW.</p><h2>When to adjust the rule</h2><ul><li><strong>New build or well-insulated house:</strong> 80 W/m² is enough.</li><li><strong>Uninsulated panel block or older house:</strong> allow 120–130 W/m².</li><li><strong>Attic:</strong> the roof overheats in summer; add 30 %.</li><li><strong>South or west facing, large glazing:</strong> add 10–20 %.</li><li><strong>Office with computers, several people:</strong> add about 100 W per person above two and 15 % for equipment.</li></ul><h2>Example</h2><p>A 28 m² living room in an insulated house with south-facing windows: 28 × 100 W = 2.8 kW, plus 10 % for orientation = 3.1 kW. The right model is 3.5 kW — it has headroom for hot days and in mild weather the inverter throttles it down to a fraction of its capacity.</p><h2>Why not “the bigger one, to be safe”</h2><p>An inverter unit is most efficient when it runs for long stretches at part load. Too much capacity reaches the set temperature fast, switches off and barely dehumidifies. The result is higher consumption and worse comfort. If you hesitate between two capacities less than 15 % apart, take the smaller one.</p><p>The calculator on the home page gives a more precise figure for your room — floor area, room type and insulation level are all it needs.</p>',
      },
      de: {
        title: 'Klimaanlage nach Quadratmetern auslegen',
        slug: 'klimaanlage-nach-quadratmetern-auslegen',
        excerpt:
          'Die Faustregel 100 W pro m², wann man sie erhöht und warum ein überdimensioniertes Gerät genauso schlecht ist wie ein zu schwaches.',
        metaTitle: 'Klimaanlage nach m² auslegen — kW pro Raumfläche',
        metaDescription:
          'Wie viel kW braucht ein Raum mit 20, 30 oder 50 m²? Eine einfache Regel, Korrekturen für Dämmung und Ausrichtung, und warum größer nicht besser ist.',
        bodyHtml:
          '<p>Der häufigste Fehler beim Kauf einer Klimaanlage ist nicht die falsche Marke, sondern die falsche Leistung. Ein zu kleines Gerät läuft den ganzen Tag auf Volllast, wird laut und kommt nicht nach. Ein zu großes schaltet alle paar Minuten ein und aus, entfeuchtet schlecht, und der Raum fühlt sich „kalt und feucht“ statt angenehm an. Wählen Sie die Leistung nach dem Raum, nicht nach dem Preis.</p><h2>Die Grundregel: 100 W pro m²</h2><p>Für einen üblichen Raum mit bis 2,7 m Höhe, durchschnittlicher Dämmung und ein bis zwei Fenstern rechnen Sie 100 W Kühlleistung pro Quadratmeter. Schlafzimmer 18 m² → 1,8 kW, also das kleinste Modell mit 2,5 kW. Wohnzimmer 30 m² → 3,0 kW, also ein Modell mit 3,5 kW. Offener Bereich mit Küche 45 m² → 4,5 kW, also 5,0 kW.</p><h2>Wann Sie die Regel anpassen</h2><ul><li><strong>Neubau oder gut gedämmtes Haus:</strong> 80 W/m² reichen.</li><li><strong>Ungedämmter Plattenbau oder älteres Haus:</strong> rechnen Sie 120–130 W/m².</li><li><strong>Dachgeschoss:</strong> das Dach heizt sich im Sommer auf; 30 % zuschlagen.</li><li><strong>Süd- oder Westlage, große Verglasung:</strong> 10–20 % zuschlagen.</li><li><strong>Büro mit Computern, mehrere Personen:</strong> etwa 100 W pro Person über zwei und 15 % für Technik zuschlagen.</li></ul><h2>Beispiel</h2><p>Wohnzimmer 28 m² im gedämmten Haus, Fenster nach Süden: 28 × 100 W = 2,8 kW, plus 10 % für die Ausrichtung = 3,1 kW. Das passende Modell hat 3,5 kW — mit Reserve für heiße Tage; bei mildem Wetter regelt der Inverter auf einen Bruchteil herunter.</p><h2>Warum nicht „lieber das größere“</h2><p>Ein Invertergerät ist am effizientesten, wenn es lange im Teillastbetrieb läuft. Zu viel Leistung erreicht die Solltemperatur schnell, schaltet ab und entfeuchtet kaum. Das Ergebnis: höherer Verbrauch und schlechterer Komfort. Wenn Sie zwischen zwei Leistungen mit weniger als 15 % Unterschied schwanken, nehmen Sie die kleinere.</p><p>Ein genaueres Ergebnis für Ihren Raum liefert der Leistungsrechner auf der Startseite — Fläche, Raumtyp und Dämmstandard genügen.</p>',
      },
    },
    faq: [
      {
        question: {
          sk: 'Koľko kW potrebujem na 20 m²?',
          en: 'How many kW for 20 m²?',
          de: 'Wie viel kW für 20 m²?',
          uk: 'Скільки кВт потрібно на 20 м²?',
        },
        answer: {
          sk: 'Pri bežnom zateplení 2,0–2,5 kW; najmenšie nástenné modely majú 2,5 kW a sú pre 20 m² ideálne.',
          en: 'With average insulation 2.0–2.5 kW; the smallest wall units are 2.5 kW and ideal for 20 m².',
          de: 'Bei durchschnittlicher Dämmung 2,0–2,5 kW; die kleinsten Wandgeräte haben 2,5 kW und passen für 20 m² ideal.',
          uk: 'За середнього утеплення — 2,0–2,5 кВт; найменші настінні блоки мають 2,5 кВт і ідеально підходять для 20 м².',
        },
      },
      {
        question: {
          sk: 'Stačí jedna jednotka na celý byt?',
          en: 'Is one unit enough for a whole flat?',
          de: 'Reicht ein Gerät für die ganze Wohnung?',
          uk: 'Чи вистачить одного блоку на всю квартиру?',
        },
        answer: {
          sk: 'Jedna nástenná jednotka chladí účinne jednu miestnosť. Pre viac izieb zvoľte multi-split (jedna vonkajšia jednotka, 2–5 vnútorných).',
          en: 'One wall unit cools one room effectively. For several rooms choose a multi-split (one outdoor unit, 2–5 indoor units).',
          de: 'Ein Wandgerät kühlt einen Raum effektiv. Für mehrere Zimmer wählen Sie Multi-Split (ein Außengerät, 2–5 Innengeräte).',
          uk: 'Один настінний блок ефективно охолоджує одну кімнату. Для кількох кімнат обирайте мульти-спліт (один зовнішній блок, 2–5 внутрішніх).',
        },
      },
    ],
  },
  {
    key: 'guide-installation-cost',
    relatedCategoryKey: 'sluzby',
    publishedAt: new Date('2026-06-16T08:00:00Z'),
    translations: {
      sk: {
        title: 'Koľko naozaj stojí montáž klimatizácie',
        slug: 'kolko-stoji-montaz-klimatizacie',
        excerpt:
          'Rozpis štandardnej montáže: práca, materiál, príplatky. A prečo „montáž od 150 €“ v inzeráte býva len začiatok.',
        metaTitle: 'Koľko stojí montáž klimatizácie na Slovensku — cenník a čo je v cene',
        metaDescription:
          'Štandardná montáž split klimatizácie stojí 320 € + materiál 95 €. Čo je v cene, čo sa pripláca a ako sa vyhnúť prekvapeniam.',
        bodyHtml:
          '<p>Cena klimatizácie v e-shope je len polovica účtu. Druhá polovica — montáž — sa dá vyčísliť dopredu rovnako presne, ak viete, čo sa do nej počíta. Tu je rozpis, podľa ktorého kalkulujeme každú zákazku.</p><h2>Štandardná montáž: 320 € s DPH</h2><p>Zahŕňa prácu dvoch technikov s certifikátom na F-plyny, osadenie vnútornej jednotky na stenu a vonkajšej na konzolu (do 2. poschodia bez plošiny), prepojenie potrubím do 3 m, vákuovanie okruhu, tlakovú skúšku dusíkom, uvedenie do prevádzky a zaškolenie. Trvá 4–6 hodín.</p><h2>Materiál: približne 95 €</h2><p>Izolované medené potrubie 1/4" a 3/8", prepojovací kábel, konzola pod vonkajšiu jednotku s antivibračnými podložkami, kondenzačná hadica a PVC lišta. Materiál sa účtuje samostatne, aby ste videli, za čo platíte, a aby sa dal upraviť podľa trasy.</p><h2>Čo sa pripláca</h2><ul><li>Každý ďalší meter trasy nad 3 m: 25 € práca + 15 € materiál.</li><li>Práca vo výške od 3. poschodia (plošina alebo horolezecká technika): od 90 €.</li><li>Čerpadlo kondenzátu, ak sa nedá odviesť samospádom: 120 €.</li><li>Prieraz do železobetónu alebo dlhšie sekanie drážky: podľa rozsahu, spravidla 30–60 €.</li></ul><h2>Príklad: obývačka na 1. poschodí, trasa 5 m</h2><p>Zariadenie 1 049 € + montáž 320 € + materiál 95 € + 2 extra metre (2 × 40 €) = <strong>1 544 € s DPH</strong>. Presne túto sumu vám ukáže kalkulačka „Cena s montážou“ na karte produktu.</p><h2>Prečo lacná montáž vyjde draho</h2><p>Inzeráty s montážou „od 150 €“ zvyčajne nezahŕňajú vákuovanie, materiál ani záruku na prácu. Neodvákuovaný okruh znamená vlhkosť v systéme a o dva roky opravu kompresora, na ktorú sa záruka výrobcu nevzťahuje. Pýtajte sa vždy na tri veci: certifikát na F-plyny, vákuovanie s tlakovou skúškou a písomný rozpis ceny.</p>',
      },
      en: {
        title: 'What air-conditioner installation really costs',
        slug: 'what-air-conditioner-installation-really-costs',
        excerpt:
          'Breakdown of a standard installation: labour, materials, surcharges. And why “installation from €150” in an ad is usually just the start.',
        metaTitle:
          'Air-conditioner installation cost in Slovakia — price list and what is included',
        metaDescription:
          'A standard split installation costs €320 + €95 materials. What is included, what costs extra and how to avoid surprises.',
        bodyHtml:
          '<p>The price of the air conditioner in the shop is only half the bill. The other half — installation — can be quoted just as precisely up front if you know what goes into it. Here is the breakdown we use for every job.</p><h2>Standard installation: €320 incl. VAT</h2><p>Covers two F-gas certified technicians, mounting the indoor unit on the wall and the outdoor unit on a bracket (up to the 2nd floor without a platform), piping up to 3 m, vacuuming the circuit, a nitrogen pressure test, commissioning and training. It takes 4–6 hours.</p><h2>Materials: about €95</h2><p>Insulated 1/4" and 3/8" copper piping, interconnecting cable, outdoor bracket with anti-vibration pads, condensate hose and PVC trunking. Materials are itemised separately so you see what you pay for and so they can be adjusted to the run.</p><h2>What costs extra</h2><ul><li>Each metre of run beyond 3 m: €25 labour + €15 materials.</li><li>Work at height from the 3rd floor (platform or rope access): from €90.</li><li>Condensate pump where gravity drainage is impossible: €120.</li><li>Core drilling through reinforced concrete or longer chasing: by scope, usually €30–60.</li></ul><h2>Example: living room on the 1st floor, 5 m run</h2><p>Unit €1,049 + installation €320 + materials €95 + 2 extra metres (2 × €40) = <strong>€1,544 incl. VAT</strong>. That is exactly the figure the “Price with installation” calculator shows on the product page.</p><h2>Why cheap installation ends up expensive</h2><p>Ads offering installation “from €150” usually exclude vacuuming, materials and a warranty on the work. A circuit that was not vacuumed means moisture in the system and a compressor repair two years later — which the manufacturer warranty does not cover. Always ask three things: F-gas certificate, vacuuming with pressure test, and a written price breakdown.</p>',
      },
      de: {
        title: 'Was die Montage einer Klimaanlage wirklich kostet',
        slug: 'was-die-montage-einer-klimaanlage-wirklich-kostet',
        excerpt:
          'Aufschlüsselung einer Standardmontage: Arbeit, Material, Zuschläge. Und warum „Montage ab 150 €“ in der Anzeige meist nur der Anfang ist.',
        metaTitle:
          'Kosten der Klimaanlagen-Montage in der Slowakei — Preisliste und Leistungsumfang',
        metaDescription:
          'Eine Standard-Splitmontage kostet 320 € + 95 € Material. Was enthalten ist, was extra kostet und wie Sie Überraschungen vermeiden.',
        bodyHtml:
          '<p>Der Preis der Klimaanlage im Shop ist nur die halbe Rechnung. Die andere Hälfte — die Montage — lässt sich genauso präzise im Voraus beziffern, wenn man weiß, was dazugehört. Hier die Aufschlüsselung, nach der wir jeden Auftrag kalkulieren.</p><h2>Standardmontage: 320 € inkl. MwSt.</h2><p>Enthält zwei F-Gas-zertifizierte Techniker, Montage des Innengeräts an der Wand und des Außengeräts auf einer Konsole (bis 2. Stock ohne Bühne), Leitung bis 3 m, Evakuieren des Kreislaufs, Druckprüfung mit Stickstoff, Inbetriebnahme und Einweisung. Dauer 4–6 Stunden.</p><h2>Material: etwa 95 €</h2><p>Isolierte Kupferleitung 1/4" und 3/8", Verbindungskabel, Konsole für das Außengerät mit Schwingungsdämpfern, Kondensatschlauch und PVC-Kanal. Material wird separat ausgewiesen, damit Sie sehen, wofür Sie zahlen, und damit es an die Strecke angepasst werden kann.</p><h2>Was extra kostet</h2><ul><li>Jeder Meter Strecke über 3 m: 25 € Arbeit + 15 € Material.</li><li>Arbeit in der Höhe ab dem 3. Stock (Bühne oder Seiltechnik): ab 90 €.</li><li>Kondensatpumpe, wenn kein Gefälleablauf möglich ist: 120 €.</li><li>Kernbohrung durch Stahlbeton oder längeres Schlitzen: nach Umfang, meist 30–60 €.</li></ul><h2>Beispiel: Wohnzimmer im 1. Stock, 5 m Strecke</h2><p>Gerät 1.049 € + Montage 320 € + Material 95 € + 2 zusätzliche Meter (2 × 40 €) = <strong>1.544 € inkl. MwSt.</strong> Genau diese Summe zeigt der Rechner „Preis mit Montage“ auf der Produktseite.</p><h2>Warum billige Montage teuer wird</h2><p>Anzeigen mit Montage „ab 150 €“ enthalten meist weder Evakuieren noch Material noch Garantie auf die Arbeit. Ein nicht evakuierter Kreislauf bedeutet Feuchtigkeit im System und in zwei Jahren eine Kompressorreparatur — die die Herstellergarantie nicht abdeckt. Fragen Sie immer nach drei Dingen: F-Gas-Zertifikat, Evakuieren mit Druckprüfung und schriftliche Preisaufstellung.</p>',
      },
    },
  },
  {
    key: 'guide-seer-scop',
    relatedCategoryKey: 'klimatizacie',
    publishedAt: new Date('2026-07-07T08:00:00Z'),
    translations: {
      sk: {
        title: 'SEER a SCOP: čo tie čísla znamenajú',
        slug: 'seer-a-scop-co-znamenaju',
        excerpt:
          'Dva ukazovatele na energetickom štítku, ktoré rozhodujú o účte za elektrinu. Ako ich čítať a koľko reálne ušetríte.',
        metaTitle: 'SEER a SCOP — čo znamenajú a ako ovplyvnia spotrebu klimatizácie',
        metaDescription:
          'SEER = sezónna účinnosť chladenia, SCOP = vykurovania. Čo je dobrá hodnota, ako súvisí s triedou A+++ a koľko ušetríte oproti A+.',
        bodyHtml:
          '<p>Na energetickom štítku klimatizácie sú dve čísla, ktoré určujú, koľko zaplatíte za elektrinu počas celej životnosti zariadenia. Nie sú to marketingové skratky — sú definované európskou normou a merajú sa rovnako u všetkých výrobcov.</p><h2>SEER — sezónna účinnosť chladenia</h2><p>SEER (Seasonal Energy Efficiency Ratio) hovorí, koľko kilowatthodín chladu vyrobí jednotka z jednej kilowatthodiny elektriny za celú chladiacu sezónu — teda nie pri jednej ideálnej teplote, ale v mixe teplôt od 20 do 35 °C, ktorý zodpovedá európskemu letu. SEER 8,5 znamená, že z 1 kWh elektriny dostanete 8,5 kWh chladu.</p><h2>SCOP — sezónna účinnosť vykurovania</h2><p>SCOP (Seasonal Coefficient of Performance) je to isté pre kúrenie, merané pre „priemerné“ európske klimatické pásmo (do ktorého patrí aj Slovensko). SCOP 4,6 znamená 4,6 kWh tepla z 1 kWh elektriny — teda približne štvrtinové náklady oproti priamemu elektrickému kúreniu.</p><h2>Ako súvisia s triedou</h2><table><thead><tr><th>Trieda</th><th>SEER (chladenie)</th><th>SCOP (vykurovanie)</th></tr></thead><tbody><tr><td>A+++</td><td>≥ 8,50</td><td>≥ 5,10</td></tr><tr><td>A++</td><td>6,10 – 8,49</td><td>4,60 – 5,09</td></tr><tr><td>A+</td><td>5,60 – 6,09</td><td>4,00 – 4,59</td></tr><tr><td>A</td><td>5,10 – 5,59</td><td>3,40 – 3,99</td></tr></tbody></table><h2>Koľko to je v eurách</h2><p>Jednotka 3,5 kW v obývačke odchladí za sezónu približne 1 200 kWh chladu. Pri SEER 6,1 (A++ spodná hranica) spotrebuje 197 kWh elektriny, pri SEER 8,5 (A+++) 141 kWh. Rozdiel 56 kWh je pri cene 0,25 €/kWh 14 € ročne — za 12 rokov 170 €. Pri kúrení sú rozdiely väčšie: 3 000 kWh tepla za sezónu stojí pri SCOP 4,0 187 € elektriny, pri SCOP 5,1 147 €.</p><h2>Čo z toho vyplýva</h2><p>Ak klimatizáciu používate len na chladenie pár týždňov v roku, priplácať za A+++ sa vracia pomaly. Ak ňou plánujete aj kúriť v prechodnom období, vyšší SCOP sa vráti za 3–5 rokov a navyše dostanete jednotku, ktorá kúri spoľahlivo aj pri −15 °C. Pri každom modeli v našom katalógu nájdete SEER a SCOP priamo v tabuľke parametrov.</p>',
      },
      en: {
        title: 'SEER and SCOP: what the numbers mean',
        slug: 'seer-and-scop-what-the-numbers-mean',
        excerpt:
          'Two figures on the energy label that decide your electricity bill. How to read them and how much you really save.',
        metaTitle: 'SEER and SCOP — meaning and impact on air-conditioner consumption',
        metaDescription:
          'SEER = seasonal cooling efficiency, SCOP = heating. What a good value is, how it maps to class A+++ and how much you save versus A+.',
        bodyHtml:
          "<p>Two numbers on an air conditioner's energy label determine what you pay for electricity over the unit's whole life. They are not marketing shorthand — they are defined by a European standard and measured the same way for every manufacturer.</p><h2>SEER — seasonal cooling efficiency</h2><p>SEER (Seasonal Energy Efficiency Ratio) tells you how many kilowatt-hours of cooling the unit produces from one kilowatt-hour of electricity over the whole cooling season — not at one ideal temperature, but across a mix of 20 to 35 °C representing a European summer. SEER 8.5 means 8.5 kWh of cooling from 1 kWh of electricity.</p><h2>SCOP — seasonal heating efficiency</h2><p>SCOP (Seasonal Coefficient of Performance) is the same for heating, measured for the “average” European climate zone (which includes Slovakia). SCOP 4.6 means 4.6 kWh of heat from 1 kWh of electricity — roughly a quarter of the cost of direct electric heating.</p><h2>How they map to classes</h2><table><thead><tr><th>Class</th><th>SEER (cooling)</th><th>SCOP (heating)</th></tr></thead><tbody><tr><td>A+++</td><td>≥ 8.50</td><td>≥ 5.10</td></tr><tr><td>A++</td><td>6.10 – 8.49</td><td>4.60 – 5.09</td></tr><tr><td>A+</td><td>5.60 – 6.09</td><td>4.00 – 4.59</td></tr><tr><td>A</td><td>5.10 – 5.59</td><td>3.40 – 3.99</td></tr></tbody></table><h2>What that is in euros</h2><p>A 3.5 kW unit in a living room delivers about 1,200 kWh of cooling per season. At SEER 6.1 (bottom of A++) it uses 197 kWh of electricity, at SEER 8.5 (A+++) 141 kWh. The 56 kWh difference is €14 a year at €0.25/kWh — €170 over 12 years. In heating the gaps are bigger: 3,000 kWh of heat per season costs €187 of electricity at SCOP 4.0 and €147 at SCOP 5.1.</p><h2>What follows</h2><p>If you only cool for a few weeks a year, paying extra for A+++ pays back slowly. If you also plan to heat in spring and autumn, a higher SCOP pays back in 3–5 years and you get a unit that heats reliably at −15 °C. Every model in our catalogue lists SEER and SCOP directly in the parameter table.</p>",
      },
      de: {
        title: 'SEER und SCOP: Was die Zahlen bedeuten',
        slug: 'seer-und-scop-was-die-zahlen-bedeuten',
        excerpt:
          'Zwei Kennzahlen auf dem Energielabel, die über die Stromrechnung entscheiden. Wie man sie liest und wie viel man wirklich spart.',
        metaTitle: 'SEER und SCOP — Bedeutung und Einfluss auf den Verbrauch der Klimaanlage',
        metaDescription:
          'SEER = saisonale Kühleffizienz, SCOP = Heizeffizienz. Was ein guter Wert ist, wie er zur Klasse A+++ passt und wie viel Sie gegenüber A+ sparen.',
        bodyHtml:
          '<p>Auf dem Energielabel einer Klimaanlage stehen zwei Zahlen, die bestimmen, was Sie über die gesamte Lebensdauer des Geräts für Strom zahlen. Es sind keine Marketingkürzel — sie sind in einer europäischen Norm definiert und werden bei allen Herstellern gleich gemessen.</p><h2>SEER — saisonale Kühleffizienz</h2><p>SEER (Seasonal Energy Efficiency Ratio) sagt, wie viele Kilowattstunden Kälte das Gerät aus einer Kilowattstunde Strom über die gesamte Kühlsaison erzeugt — nicht bei einer idealen Temperatur, sondern im Mix von 20 bis 35 °C, der einem europäischen Sommer entspricht. SEER 8,5 bedeutet 8,5 kWh Kälte aus 1 kWh Strom.</p><h2>SCOP — saisonale Heizeffizienz</h2><p>SCOP (Seasonal Coefficient of Performance) ist dasselbe fürs Heizen, gemessen für die „mittlere“ europäische Klimazone (zu der auch die Slowakei gehört). SCOP 4,6 bedeutet 4,6 kWh Wärme aus 1 kWh Strom — also etwa ein Viertel der Kosten einer direkten Elektroheizung.</p><h2>Zusammenhang mit der Klasse</h2><table><thead><tr><th>Klasse</th><th>SEER (Kühlen)</th><th>SCOP (Heizen)</th></tr></thead><tbody><tr><td>A+++</td><td>≥ 8,50</td><td>≥ 5,10</td></tr><tr><td>A++</td><td>6,10 – 8,49</td><td>4,60 – 5,09</td></tr><tr><td>A+</td><td>5,60 – 6,09</td><td>4,00 – 4,59</td></tr><tr><td>A</td><td>5,10 – 5,59</td><td>3,40 – 3,99</td></tr></tbody></table><h2>Was das in Euro heißt</h2><p>Ein Gerät mit 3,5 kW im Wohnzimmer liefert pro Saison etwa 1.200 kWh Kälte. Bei SEER 6,1 (Untergrenze A++) verbraucht es 197 kWh Strom, bei SEER 8,5 (A+++) 141 kWh. Die Differenz von 56 kWh macht bei 0,25 €/kWh 14 € im Jahr — 170 € in 12 Jahren. Beim Heizen sind die Unterschiede größer: 3.000 kWh Wärme pro Saison kosten bei SCOP 4,0 187 € Strom, bei SCOP 5,1 147 €.</p><h2>Was daraus folgt</h2><p>Wer nur wenige Wochen im Jahr kühlt, bekommt den Aufpreis für A+++ langsam zurück. Wer in der Übergangszeit auch heizen will, hat einen höheren SCOP in 3–5 Jahren wieder drin und bekommt zudem ein Gerät, das auch bei −15 °C zuverlässig heizt. Bei jedem Modell in unserem Katalog finden Sie SEER und SCOP direkt in der Tabelle der technischen Daten.</p>',
      },
    },
  },
];

/** SEO-valuable filter combinations with their own copy (indexable). */
export const landingFacets: Array<{
  categoryKey: string;
  facetQuery: string;
  translations: Record<
    'sk' | 'en' | 'de' | 'uk',
    { slug: string; title: string; h1: string; metaDescription: string; introHtml: string }
  >;
}> = [
  {
    categoryKey: 'nastenne-klimatizacie',
    facetQuery: 'brand=daikin',
    translations: {
      sk: {
        slug: 'nastenne-klimatizacie-daikin',
        title: 'Nástenné klimatizácie Daikin — Sensira+ a Perfera s montážou',
        h1: 'Nástenné klimatizácie Daikin',
        metaDescription:
          'Daikin Sensira+ a Perfera 2,5–5 kW skladom. Tichý chod od 19 dB, wifi v základe, kúrenie do −20 °C, certifikovaná montáž a 5-ročná záruka.',
        introHtml:
          '<p>Daikin vyrába klimatizácie od roku 1924 a rady Sensira+ a Perfera patria na Slovensku k najpredávanejším. Spoločné majú chladivo R32, wifi modul v základe a hlučnosť od 19 dB; Perfera pridáva triedu A+++ aj v kúrení, čistenie vzduchu Flash Streamer a prevádzku do −20 °C. Ako certifikovaný partner poskytujeme na montáž a registráciu predĺženú záruku 5 rokov.</p>',
      },
      en: {
        slug: 'daikin-wall-mounted-air-conditioners',
        title: 'Daikin wall-mounted air conditioners — Sensira+ and Perfera with installation',
        h1: 'Daikin wall-mounted air conditioners',
        metaDescription:
          'Daikin Sensira+ and Perfera 2.5–5 kW in stock. Quiet from 19 dB, wifi included, heating to −20 °C, certified installation and a 5-year warranty.',
        introHtml:
          '<p>Daikin has built air conditioners since 1924 and the Sensira+ and Perfera ranges are among the best sellers in Slovakia. They share R32 refrigerant, built-in wifi and sound levels from 19 dB; Perfera adds class A+++ in heating too, Flash Streamer air purification and operation down to −20 °C. As a certified partner we provide a 5-year warranty with installation and registration.</p>',
      },
      de: {
        slug: 'daikin-wand-klimageraete',
        title: 'Daikin Wand-Klimageräte — Sensira+ und Perfera mit Montage',
        h1: 'Daikin Wand-Klimageräte',
        metaDescription:
          'Daikin Sensira+ und Perfera 2,5–5 kW auf Lager. Leise ab 19 dB, WLAN inklusive, Heizen bis −20 °C, zertifizierte Montage und 5 Jahre Garantie.',
        introHtml:
          '<p>Daikin baut seit 1924 Klimaanlagen, und die Reihen Sensira+ und Perfera gehören in der Slowakei zu den meistverkauften. Gemeinsam haben sie das Kältemittel R32, integriertes WLAN und Schallpegel ab 19 dB; Perfera ergänzt Klasse A+++ auch beim Heizen, die Luftreinigung Flash Streamer und Betrieb bis −20 °C. Als zertifizierter Partner gewähren wir bei Montage und Registrierung 5 Jahre Garantie.</p>',
      },
      // REVIEW: native check
      uk: {
        slug: 'nastinni-kondytsionery-daikin',
        title: 'Настінні кондиціонери Daikin — Sensira+ і Perfera з монтажем',
        h1: 'Настінні кондиціонери Daikin',
        metaDescription:
          'Daikin Sensira+ і Perfera 2,5–5 кВт у наявності. Тиха робота від 19 дБ, Wi-Fi у базі, обігрів до −20 °C, сертифікований монтаж і 5 років гарантії.',
        introHtml:
          '<p>Daikin виробляє кондиціонери з 1924 року, а серії Sensira+ і Perfera належать до найпродаваніших у Словаччині. Спільне в них — холодоагент R32, Wi-Fi модуль у базовій комплектації та рівень шуму від 19 дБ; Perfera додає клас A+++ ще й в обігріві, очищення повітря Flash Streamer і роботу до −20 °C. Як сертифікований партнер ми надаємо на монтаж і реєстрацію подовжену гарантію 5 років.</p>',
      },
    },
  },
];

export const guides: SeedGuide[] = [...guidesBase, ...guidesMore].map((g) => ({
  ...g,
  translations: { ...g.translations, uk: guideTranslationsUk[g.key] ?? g.translations.en },
}));
