import type { CategoryContent } from './category-content.js';

/**
 * Long-form category copy, part 1: wall-mounted AC, portable AC, heat pumps, ventilation.
 * SK is primary; EN/DE are translations (REVIEW: native check). Prices/figures are mid-2026
 * orientation values (REVIEW: facts).
 */
export const categoryContent1: Record<string, Omit<CategoryContent, 'uk'>> = {
  'nastenne-klimatizacie': {
    sk: {
      introHtml:
        '<p>Nástenná split klimatizácia je najpredávanejší typ chladenia do bytov, kancelárií a rodinných domov: tichá vnútorná jednotka na stene, vonkajšia jednotka na fasáde alebo balkóne a medzi nimi dve medené rúrky. Moderné inverterové modely chladia aj kúria — v prechodnom období nahradia hlavné kúrenie za zlomok ceny.</p><p>V tejto kategórii nájdete modely Daikin a Mitsubishi Electric s výkonom 2,0 až 7,0 kW, teda pre miestnosti od 15 do 70 m². Pri každom uvádzame odporúčanú plochu, hlučnosť vnútornej jednotky (od 19 dB(A)), SEER/SCOP, triedu energetickej účinnosti a typ chladiva. Cena montáže vrátane materiálu sa počíta priamo na karte produktu; montáž vykonávajú naši certifikovaní technici.</p>',
      seoFooterHtml:
        '<h2>Ako vybrať nástennú klimatizáciu</h2><p>Začnite výkonom: na 1 m² bežnej miestnosti počítajte približne 100 W chladiaceho výkonu, pri podkroví, veľkých oknách alebo južnej orientácii až 130 – 150 W. Model s 2,5 kW pokryje spálňu do 25 m², 3,5 kW obývačku do 35 m² a 5 kW otvorený priestor s kuchyňou do 50 m². Predimenzovanie nepomáha — jednotka sa cyklicky vypína, horšie odvlhčuje a hlučí; ak váhate medzi dvoma výkonmi, použite kalkulačku na hlavnej stránke, ktorá zohľadní zateplenie aj typ miestnosti.</p><h2>Hlučnosť: na čo sa pozerať</h2><p>Výrobcovia uvádzajú akustický tlak vnútornej jednotky v najnižšom stupni — 19 – 21 dB(A) je úroveň šepotu a hodí sa do spálne. Rovnako dôležitá je vonkajšia jednotka: 45 – 50 dB(A) v 1 m je dnes bežné, tichý nočný režim ju zníži o 3 – 5 dB. Ak ide jednotka na fasádu bytového domu, doložte správcovi práve tieto čísla.</p><h2>Účinnosť a prevádzkové náklady</h2><p>SEER (chladenie) a SCOP (kúrenie) sú sezónne ukazovatele: model s SEER 8,5 (A+++) spotrebuje na chladenie o štvrtinu menej než model so SEER 6,1 (A++). Pri 3,5 kW jednotke a 500 hodinách chladenia ročne ide o rozdiel okolo 15 – 20 € — a pri kúrení klimatizáciou v prechodnom období ešte viac. Účinnosť podporí správna montáž: krátke potrubie, tienené miesto pre vonkajšiu jednotku a pravidelne čistené filtre.</p><h2>Funkcie, ktoré majú zmysel</h2><ul><li><strong>Wi‑Fi ovládanie</strong> — zapnete chladenie cestou domov, sledujete spotrebu.</li><li><strong>3D prúdenie a snímač prítomnosti</strong> — vzduch nefúka priamo na ľudí, tzv. „Coandov efekt“ vedie chladný vzduch po strope.</li><li><strong>Filtrácia</strong> — plazmové alebo enzýmové filtre zachytia peľ a prach; pre alergikov zmysluplné, ale filter treba meniť.</li><li><strong>Kúrenie do −15 °C</strong> — modely s tepelným výkonom garantovaným pri nízkych teplotách (Daikin Perfera, Mitsubishi Hyper Heating) nahradia elektrické kúrenie.</li></ul><h2>Montáž a chladivo</h2><p>Všetky modely sú predplnené chladivom R32; podľa nariadenia (EÚ) 2024/573 ich smie uviesť do prevádzky len certifikovaná osoba, preto pri objednávke vyberáte montáž od nás alebo zadáte certifikát vlastného technika. Základná montáž zahŕňa 3 m potrubia, konzolu, odvod kondenzátu, vákuovanie a uvedenie do prevádzky; ďalšie metre, práca vo výške a čerpadlo kondenzátu sú v cenníku na karte produktu. Termín montáže dohodneme do 3 pracovných dní od zaplatenia.</p><h2>Záruka a servis</h2><p>Zákonná zodpovednosť za vady je 24 mesiacov; výrobcovia pri montáži certifikovanou firmou a registrácii zariadenia poskytujú predĺženú komerčnú záruku 3 – 5 rokov. Ročný servis (čistenie výparníka, kontrola tesnosti) je podmienkou záruky a udrží účinnosť — objednáte ho v kategórii služby.</p>',
    },
    en: {
      introHtml:
        '<p>A wall-mounted split air conditioner is the best-selling type of cooling for flats, offices and family homes: a quiet indoor unit on the wall, an outdoor unit on the facade or balcony and two copper pipes between them. Modern inverter models cool and heat — in spring and autumn they replace the main heating at a fraction of the cost.</p><p>This category holds Daikin and Mitsubishi Electric models from 2.0 to 7.0 kW, i.e. for rooms from 15 to 70 m². For each we list the recommended area, indoor noise (from 19 dB(A)), SEER/SCOP, energy class and refrigerant. Installation including materials is priced right on the product page; our certified technicians install.</p>',
      seoFooterHtml:
        '<h2>How to choose a wall-mounted air conditioner</h2><p>Start with capacity: allow about 100 W of cooling per m² of an ordinary room, up to 130 – 150 W for attics, large windows or a south-facing room. A 2.5 kW model covers a bedroom up to 25 m², 3.5 kW a living room up to 35 m² and 5 kW an open-plan space with kitchen up to 50 m². Oversizing does not help — the unit short-cycles, dehumidifies worse and gets louder; if torn between two sizes, use the calculator on the home page, which accounts for insulation and room type.</p><h2>Noise: what to look at</h2><p>Manufacturers state the indoor sound pressure at the lowest fan speed — 19 – 21 dB(A) is whisper level and suits a bedroom. The outdoor unit matters just as much: 45 – 50 dB(A) at 1 m is normal today, a quiet night mode cuts it by 3 – 5 dB. If the unit goes on an apartment building facade, give the manager exactly these figures.</p><h2>Efficiency and running costs</h2><p>SEER (cooling) and SCOP (heating) are seasonal figures: a SEER 8.5 (A+++) model uses a quarter less for cooling than SEER 6.1 (A++). For a 3.5 kW unit and 500 cooling hours a year that is a difference of about 15 – 20 € — and more when heating with the unit in the shoulder seasons. Good installation supports efficiency: short piping, a shaded spot for the outdoor unit and regularly cleaned filters.</p><h2>Features that make sense</h2><ul><li><strong>Wi‑Fi control</strong> — start cooling on the way home, watch consumption.</li><li><strong>3D airflow and presence sensor</strong> — no draught on people; the "Coanda effect" leads cool air along the ceiling.</li><li><strong>Filtration</strong> — plasma or enzyme filters catch pollen and dust; useful for allergy sufferers, but filters must be replaced.</li><li><strong>Heating down to −15 °C</strong> — models with guaranteed heating output at low temperatures (Daikin Perfera, Mitsubishi Hyper Heating) replace electric heating.</li></ul><h2>Installation and refrigerant</h2><p>All models are pre-charged with R32; under Regulation (EU) 2024/573 only a certified person may commission them, so at checkout you choose our installation or enter your own technician\'s certificate. Basic installation includes 3 m of piping, bracket, condensate drain, vacuuming and commissioning; extra metres, work at height and a condensate pump are priced on the product page. We agree the date within 3 business days of payment.</p><h2>Warranty and service</h2><p>Statutory liability for defects is 24 months; with certified installation and registration manufacturers offer an extended commercial guarantee of 3 – 5 years. Annual service (evaporator cleaning, leak check) is a guarantee condition and keeps efficiency up — book it in the services category.</p>',
    },
    de: {
      introHtml:
        '<p>Die Wand-Split-Klimaanlage ist der meistverkaufte Kühltyp für Wohnungen, Büros und Einfamilienhäuser: ein leises Innengerät an der Wand, ein Außengerät an Fassade oder Balkon und dazwischen zwei Kupferleitungen. Moderne Inverter-Modelle kühlen und heizen — in der Übergangszeit ersetzen sie die Hauptheizung zu einem Bruchteil der Kosten.</p><p>In dieser Kategorie finden Sie Modelle von Daikin und Mitsubishi Electric mit 2,0 bis 7,0 kW, also für Räume von 15 bis 70 m². Bei jedem nennen wir die empfohlene Fläche, den Schallpegel innen (ab 19 dB(A)), SEER/SCOP, Energieklasse und Kältemittel. Die Montage inklusive Material wird direkt auf der Produktseite berechnet; montiert wird von unseren zertifizierten Technikern.</p>',
      seoFooterHtml:
        '<h2>So wählen Sie das Wandgerät</h2><p>Beginnen Sie mit der Leistung: Rechnen Sie etwa 100 W Kühlleistung pro m² eines normalen Raums, bei Dachgeschoss, großen Fenstern oder Südlage 130 – 150 W. Ein 2,5-kW-Modell deckt ein Schlafzimmer bis 25 m², 3,5 kW ein Wohnzimmer bis 35 m² und 5 kW einen offenen Wohnbereich mit Küche bis 50 m². Überdimensionierung hilft nicht — das Gerät taktet, entfeuchtet schlechter und wird lauter; bei Zweifeln zwischen zwei Größen nutzen Sie den Rechner auf der Startseite, der Dämmung und Raumtyp berücksichtigt.</p><h2>Lautstärke: worauf achten</h2><p>Hersteller nennen den Schalldruck des Innengeräts in der niedrigsten Stufe — 19 – 21 dB(A) ist Flüsterniveau und passt ins Schlafzimmer. Ebenso wichtig ist das Außengerät: 45 – 50 dB(A) in 1 m sind heute üblich, ein leiser Nachtmodus senkt um 3 – 5 dB. Kommt das Gerät an die Fassade eines Mehrfamilienhauses, legen Sie der Verwaltung genau diese Zahlen vor.</p><h2>Effizienz und Betriebskosten</h2><p>SEER (Kühlen) und SCOP (Heizen) sind Saisonwerte: Ein Modell mit SEER 8,5 (A+++) verbraucht zum Kühlen ein Viertel weniger als eines mit SEER 6,1 (A++). Bei einem 3,5-kW-Gerät und 500 Kühlstunden pro Jahr sind das rund 15 – 20 € — beim Heizen in der Übergangszeit noch mehr. Gute Montage unterstützt die Effizienz: kurze Leitungen, schattiger Platz für das Außengerät und regelmäßig gereinigte Filter.</p><h2>Sinnvolle Funktionen</h2><ul><li><strong>WLAN-Steuerung</strong> — Kühlung auf dem Heimweg starten, Verbrauch verfolgen.</li><li><strong>3D-Luftführung und Anwesenheitssensor</strong> — kein Luftzug auf Personen; der „Coanda-Effekt“ führt kühle Luft an der Decke entlang.</li><li><strong>Filterung</strong> — Plasma- oder Enzymfilter fangen Pollen und Staub; für Allergiker sinnvoll, aber Filter müssen gewechselt werden.</li><li><strong>Heizen bis −15 °C</strong> — Modelle mit garantierter Heizleistung bei tiefen Temperaturen (Daikin Perfera, Mitsubishi Hyper Heating) ersetzen Elektroheizungen.</li></ul><h2>Montage und Kältemittel</h2><p>Alle Modelle sind mit R32 vorbefüllt; nach der Verordnung (EU) 2024/573 darf sie nur eine zertifizierte Person in Betrieb nehmen, daher wählen Sie bei der Bestellung unsere Montage oder geben das Zertifikat Ihres Technikers an. Die Basismontage umfasst 3 m Leitung, Konsole, Kondensatablauf, Evakuieren und Inbetriebnahme; weitere Meter, Arbeiten in der Höhe und Kondensatpumpe stehen im Preis auf der Produktseite. Den Termin vereinbaren wir innerhalb von 3 Werktagen nach Zahlung.</p><h2>Garantie und Service</h2><p>Die gesetzliche Mängelhaftung beträgt 24 Monate; bei zertifizierter Montage und Registrierung gewähren Hersteller eine verlängerte Garantie von 3 – 5 Jahren. Der Jahresservice (Verdampferreinigung, Dichtheitsprüfung) ist Garantiebedingung und erhält die Effizienz — buchbar in der Kategorie Leistungen.</p>',
    },
    faq: [
      {
        question: {
          sk: 'Koľko stojí nástenná klimatizácia s montážou?',
          en: 'How much does a wall unit cost installed?',
          de: 'Was kostet ein Wandgerät mit Montage?',
          uk: 'Скільки коштує настінний кондиціонер із монтажем?',
        },
        answer: {
          sk: 'Model 2,5 – 3,5 kW značky Daikin alebo Mitsubishi Electric stojí 900 – 1 500 € a základná montáž 320 € + materiál; celkovo počítajte s 1 350 – 2 000 € pre jednu miestnosť. Presnú cenu vidíte na karte produktu.',
          en: 'A 2.5 – 3.5 kW Daikin or Mitsubishi Electric model costs 900 – 1,500 € plus basic installation of 320 € + materials; expect 1,350 – 2,000 € for one room in total. The exact price is on the product page.',
          de: 'Ein 2,5 – 3,5-kW-Modell von Daikin oder Mitsubishi Electric kostet 900 – 1 500 € plus Basismontage 320 € + Material; rechnen Sie mit 1 350 – 2 000 € für einen Raum. Den genauen Preis zeigt die Produktseite.',
          uk: 'Модель Daikin або Mitsubishi Electric на 2,5 – 3,5 кВт коштує 900 – 1 500 € плюс базовий монтаж 320 € і матеріал; для однієї кімнати розраховуйте загалом на 1 350 – 2 000 €. Точну ціну наведено на сторінці товару.',
        },
      },
      {
        question: {
          sk: 'Ako ďaleko môže byť vonkajšia jednotka od vnútornej?',
          en: 'How far can the outdoor unit be from the indoor unit?',
          de: 'Wie weit darf das Außengerät vom Innengerät entfernt sein?',
          uk: 'Наскільки далеко зовнішній блок може бути від внутрішнього?',
        },
        answer: {
          sk: 'Bežne 15 – 20 m potrubia a 10 – 12 m prevýšenia; nad 3 m sa účtuje každý ďalší meter. Kratšie potrubie znamená vyššiu účinnosť.',
          en: 'Typically 15 – 20 m of piping and 10 – 12 m height difference; every metre beyond 3 m is charged. Shorter piping means higher efficiency.',
          de: 'Üblich sind 15 – 20 m Leitung und 10 – 12 m Höhenunterschied; jeder Meter über 3 m wird berechnet. Kürzere Leitungen bedeuten höhere Effizienz.',
          uk: 'Зазвичай 15 – 20 м трубопроводу і 10 – 12 м перепаду висоти; кожен метр понад 3 м оплачується окремо. Коротша траса означає вищу ефективність.',
        },
      },
      {
        question: {
          sk: 'Dá sa nástennou klimatizáciou kúriť celú zimu?',
          en: 'Can a wall unit heat all winter?',
          de: 'Kann man mit einem Wandgerät den ganzen Winter heizen?',
          uk: 'Чи може настінний блок гріти всю зиму?',
        },
        answer: {
          sk: 'Modely s garantovaným výkonom pri −15 °C áno; pri silnom mraze klesá účinnosť a odporúčame záložný zdroj. Pre bežnú zimu je SCOP 4 – 5 lacnejší než priamy elektrický ohrev trojnásobne.',
          en: 'Models with guaranteed output at −15 °C can; in hard frost efficiency drops and a backup source is advisable. For an average winter SCOP 4 – 5 is three times cheaper than direct electric heating.',
          de: 'Modelle mit garantierter Leistung bei −15 °C ja; bei starkem Frost sinkt die Effizienz und eine Reserve ist ratsam. Für einen normalen Winter ist SCOP 4 – 5 dreimal günstiger als direkte Elektroheizung.',
          uk: 'Моделі з гарантованою потужністю за −15 °C — так; у сильний мороз ефективність падає, тож варто мати резервне джерело. За середньої зими SCOP 4 – 5 утричі дешевший за пряме електричне опалення.',
        },
      },
      {
        question: {
          sk: 'Potrebujem súhlas správcu bytového domu?',
          en: "Do I need the building manager's consent?",
          de: 'Brauche ich die Zustimmung der Hausverwaltung?',
          uk: 'Чи потрібна згода управителя будинку?',
        },
        answer: {
          sk: 'Áno, vonkajšia jednotka na fasáde je zásahom do spoločných častí. Pripravíme vám podklady o hluku a rozmeroch; alternatívou je umiestnenie na balkón alebo lodžiu.',
          en: 'Yes, an outdoor unit on the facade affects the common parts. We prepare noise and dimension data for you; a balcony or loggia location is an alternative.',
          de: 'Ja, ein Außengerät an der Fassade betrifft das Gemeinschaftseigentum. Wir bereiten Unterlagen zu Lautstärke und Maßen vor; Alternative ist der Balkon oder die Loggia.',
          uk: 'Так, зовнішній блок на фасаді стосується спільних частин будинку. Ми підготуємо для вас дані про шум і габарити; альтернатива — розміщення на балконі чи лоджії.',
        },
      },
      {
        question: {
          sk: 'Aký je rozdiel medzi Daikin a Mitsubishi Electric?',
          en: 'What is the difference between Daikin and Mitsubishi Electric?',
          de: 'Was ist der Unterschied zwischen Daikin und Mitsubishi Electric?',
          uk: 'Яка різниця між Daikin і Mitsubishi Electric?',
        },
        answer: {
          sk: 'Obe značky sú japonská špička s porovnateľnou účinnosťou a životnosťou. Daikin má širšiu ponuku dizajnových jednotiek, Mitsubishi Electric vyniká tichým chodom a výkonom pri nízkych teplotách (Hyper Heating).',
          en: 'Both are Japanese top brands with comparable efficiency and lifetime. Daikin offers more design units, Mitsubishi Electric excels in quietness and low-temperature output (Hyper Heating).',
          de: 'Beide sind japanische Spitzenmarken mit vergleichbarer Effizienz und Lebensdauer. Daikin bietet mehr Designgeräte, Mitsubishi Electric punktet mit Laufruhe und Leistung bei tiefen Temperaturen (Hyper Heating).',
          uk: 'Обидва — японські топбренди з порівнянною ефективністю та строком служби. Daikin пропонує більше дизайнерських блоків, Mitsubishi Electric вирізняється тихою роботою і потужністю за низьких температур (Hyper Heating).',
        },
      },
    ],
  },

  'mobilne-klimatizacie': {
    sk: {
      introHtml:
        '<p>Mobilná klimatizácia je riešenie pre situácie, keď montáž split systému nie je možná: podnájom, pamiatkovo chránená fasáda, chata alebo kancelária, kde treba chladiť len pár týždňov v roku. Zapojíte ju do zásuvky, hadicu vyvediete do okna a chladí do 15 minút.</p><p>Ponúkame modely s výkonom 2,0 – 3,5 kW pre miestnosti do 25 – 35 m², vrátane variantov s dvoma hadicami a s funkciou kúrenia. Pri každom uvádzame skutočnú hlučnosť, EER a triedu energetickej účinnosti — mobilné jednotky sú z princípu menej účinné než nástenné, preto ich odporúčame ako doplnok alebo dočasné riešenie. Ak môžete montovať, pozrite si <a href="/klimatizacie/nastenne">nástenné klimatizácie</a>.</p>',
      seoFooterHtml:
        '<h2>Ako funguje mobilná klimatizácia</h2><p>Celý chladiaci okruh je v jednej skrini v miestnosti; teplo z kondenzátora odvádza hadica von. Pri jednohadicovom modeli sa vzduch nasáva z miestnosti a vyfukuje von — vzniká podtlak, ktorý netesnosťami vťahuje teplý vzduch zvonku. Preto reálny výkon jednohadicovej jednotky zodpovedá zhruba dvom tretinám štítkového a modely s dvoma hadicami (nasávanie aj výfuk cez okno) chladia o 20 – 30 % účinnejšie.</p><h2>Na čo sa pozerať pri výbere</h2><ul><li><strong>Výkon</strong> — 2,0 kW na miestnosť do 20 m², 2,6 kW do 25 m², 3,5 kW do 35 m²; radšej väčší, keďže časť výkonu sa stráca podtlakom.</li><li><strong>Hlučnosť</strong> — 52 – 60 dB(A) je pri kompresore v miestnosti bežné; do spálne vyberajte model s nočným režimom pod 50 dB(A).</li><li><strong>Utesnenie okna</strong> — tesniaca sada do otočno-sklopného okna je najdôležitejšie príslušenstvo; bez nej stráca jednotka až polovicu účinku.</li><li><strong>Odvod kondenzátu</strong> — modely s odparovaním kondenzátu netreba vylievať; pri vysokej vlhkosti však nádrž stále treba kontrolovať.</li><li><strong>Kúrenie</strong> — modely s tepelným čerpadlom kúria v prechodnom období s COP okolo 2,5, teda výrazne lacnejšie než teplovzdušný ventilátor.</li></ul><h2>Spotreba a prevádzkové náklady</h2><p>Mobilná jednotka s 2,6 kW odoberá 900 – 1 100 W; pri 8 hodinách denne po celý júl a august je to približne 500 kWh, čiže 100 – 130 € elektriny. Nástenný split s rovnakým výkonom by spotreboval polovicu. Ak plánujete chladiť každé leto, návratnosť splitu s montážou je 4 – 6 rokov.</p><h2>Umiestnenie a bezpečnosť</h2><p>Jednotku postavte minimálne 50 cm od steny a nábytku, hadicu veďte čo najkratšie a bez zalomenia — dlhá hadica sa zohrieva a vyžaruje teplo späť do miestnosti. Väčšina modelov používa chladivo R290 (propán) v malej náplni; je bezpečné, ale jednotku neprevádzkujte v tesnej blízkosti otvoreného ohňa a neprepichujte okruh.</p><h2>Alternatívy bez vonkajšej jednotky</h2><p>Ak správca domu neschváli fasádu, ale máte balkón, zvážte split s vonkajšou jednotkou na balkóne. Pre jednu miestnosť je možný aj monoblok cez stenu s dvomi otvormi. Porovnanie nájdete v návode <a href="/poradna/klimatizacia-do-bytu-bez-vonkajsej-jednotky">Klimatizácia do bytu bez vonkajšej jednotky</a>.</p>',
    },
    en: {
      introHtml:
        '<p>A portable air conditioner is the answer when a split system cannot be installed: rented flats, protected facades, a cottage or an office that needs cooling only a few weeks a year. Plug it in, route the hose to the window and it cools within 15 minutes.</p><p>We offer 2.0 – 3.5 kW models for rooms up to 25 – 35 m², including dual-hose variants and models with heating. For each we state the real noise level, EER and energy class — portable units are inherently less efficient than wall units, so we recommend them as a supplement or temporary solution. If you can install, see <a href="/en/air-conditioning/wall-mounted">wall-mounted units</a>.</p>',
      seoFooterHtml:
        '<h2>How a portable air conditioner works</h2><p>The whole refrigerant circuit sits in one cabinet in the room; a hose exhausts the condenser heat outside. A single-hose model draws air from the room and blows it out — creating negative pressure that pulls warm outside air in through gaps. Real capacity of a single-hose unit is therefore about two thirds of the label, and dual-hose models (intake and exhaust through the window) cool 20 – 30 % more efficiently.</p><h2>What to look at</h2><ul><li><strong>Capacity</strong> — 2.0 kW for a room up to 20 m², 2.6 kW up to 25 m², 3.5 kW up to 35 m²; err on the larger side since part of the output is lost to negative pressure.</li><li><strong>Noise</strong> — 52 – 60 dB(A) is normal with the compressor in the room; for a bedroom choose a model with a night mode below 50 dB(A).</li><li><strong>Window sealing</strong> — a sealing kit for tilt-and-turn windows is the most important accessory; without it the unit loses up to half its effect.</li><li><strong>Condensate</strong> — self-evaporating models need no emptying, but the tank still needs checking in high humidity.</li><li><strong>Heating</strong> — heat-pump models heat in the shoulder seasons with a COP around 2.5, far cheaper than a fan heater.</li></ul><h2>Consumption and running costs</h2><p>A 2.6 kW portable draws 900 – 1,100 W; at 8 hours a day through July and August that is about 500 kWh, i.e. 100 – 130 € of electricity. A wall split of the same capacity would use half. If you plan to cool every summer, an installed split pays back in 4 – 6 years.</p><h2>Placement and safety</h2><p>Keep the unit at least 50 cm from walls and furniture and the hose as short and unkinked as possible — a long hose heats up and radiates heat back into the room. Most models use R290 (propane) in a small charge; it is safe, but do not run the unit next to an open flame and never pierce the circuit.</p><h2>Alternatives without an outdoor unit</h2><p>If the manager rejects the facade but you have a balcony, consider a split with the outdoor unit on the balcony. For one room a through-the-wall monobloc with two openings is also possible. See the guide <a href="/en/guides/air-conditioning-without-outdoor-unit">Air conditioning without an outdoor unit</a>.</p>',
    },
    de: {
      introHtml:
        '<p>Eine mobile Klimaanlage ist die Lösung, wenn ein Splitsystem nicht montiert werden kann: Mietwohnung, geschützte Fassade, Ferienhaus oder ein Büro, das nur wenige Wochen im Jahr gekühlt wird. Einstecken, Schlauch zum Fenster führen — nach 15 Minuten kühlt sie.</p><p>Wir bieten Modelle mit 2,0 – 3,5 kW für Räume bis 25 – 35 m², auch mit zwei Schläuchen und mit Heizfunktion. Bei jedem nennen wir die tatsächliche Lautstärke, EER und Energieklasse — mobile Geräte sind prinzipbedingt weniger effizient als Wandgeräte, daher empfehlen wir sie als Ergänzung oder Übergangslösung. Wenn Montage möglich ist, sehen Sie sich <a href="/de/klimaanlagen/wandgeraete">Wandgeräte</a> an.</p>',
      seoFooterHtml:
        '<h2>So funktioniert eine mobile Klimaanlage</h2><p>Der gesamte Kältekreislauf steckt in einem Gehäuse im Raum; die Wärme des Verflüssigers führt ein Schlauch nach draußen. Beim Einschlauchgerät wird Raumluft angesaugt und ausgeblasen — es entsteht Unterdruck, der warme Außenluft durch Ritzen nachzieht. Die reale Leistung eines Einschlauchgeräts liegt daher bei etwa zwei Dritteln des Etiketts; Zweischlauchgeräte (Ansaugung und Abluft durchs Fenster) kühlen 20 – 30 % effizienter.</p><h2>Worauf achten</h2><ul><li><strong>Leistung</strong> — 2,0 kW für Räume bis 20 m², 2,6 kW bis 25 m², 3,5 kW bis 35 m²; lieber größer, weil ein Teil durch Unterdruck verloren geht.</li><li><strong>Lautstärke</strong> — 52 – 60 dB(A) sind mit Verdichter im Raum üblich; fürs Schlafzimmer ein Modell mit Nachtmodus unter 50 dB(A).</li><li><strong>Fensterabdichtung</strong> — ein Dichtset für Dreh-Kipp-Fenster ist das wichtigste Zubehör; ohne verliert das Gerät bis zur Hälfte der Wirkung.</li><li><strong>Kondensat</strong> — Modelle mit Verdunstung müssen nicht geleert werden, bei hoher Luftfeuchte ist der Tank dennoch zu prüfen.</li><li><strong>Heizen</strong> — Wärmepumpenmodelle heizen in der Übergangszeit mit COP um 2,5, deutlich günstiger als ein Heizlüfter.</li></ul><h2>Verbrauch und Betriebskosten</h2><p>Ein 2,6-kW-Mobilgerät nimmt 900 – 1 100 W auf; bei 8 Stunden täglich im Juli und August sind das etwa 500 kWh, also 100 – 130 € Strom. Ein Wand-Splitgerät gleicher Leistung bräuchte die Hälfte. Wer jeden Sommer kühlt, amortisiert ein montiertes Splitgerät in 4 – 6 Jahren.</p><h2>Aufstellung und Sicherheit</h2><p>Mindestens 50 cm Abstand zu Wand und Möbeln, Schlauch so kurz und knickfrei wie möglich — ein langer Schlauch erwärmt sich und strahlt Wärme zurück in den Raum. Die meisten Modelle nutzen R290 (Propan) in kleiner Füllung; das ist sicher, aber nicht neben offenem Feuer betreiben und den Kreislauf nie anbohren.</p><h2>Alternativen ohne Außengerät</h2><p>Lehnt die Verwaltung die Fassade ab, Sie haben aber einen Balkon, kommt ein Splitgerät mit Außengerät auf dem Balkon infrage. Für einen Raum ist auch ein Wand-Monoblock mit zwei Öffnungen möglich. Vergleich im Ratgeber <a href="/de/ratgeber/klimaanlage-ohne-aussengeraet">Klimaanlage ohne Außengerät</a>.</p>',
    },
    faq: [
      {
        question: {
          sk: 'Musí ísť hadica von oknom?',
          en: 'Does the hose have to go out of the window?',
          de: 'Muss der Schlauch aus dem Fenster?',
          uk: 'Чи обов’язково виводити шланг у вікно?',
        },
        answer: {
          sk: 'Áno, teplý vzduch treba odviesť von — oknom s tesniacou sadou, otvorom v stene alebo do nevykurovanej chodby. Bez odvodu jednotka miestnosť ohrieva.',
          en: 'Yes, the warm air must go outside — through a window with a sealing kit, a wall opening or into an unheated corridor. Without an exhaust the unit heats the room.',
          de: 'Ja, die warme Luft muss nach draußen — durch ein Fenster mit Dichtset, eine Wandöffnung oder in einen unbeheizten Flur. Ohne Abluft heizt das Gerät den Raum.',
          uk: 'Так, тепле повітря має виходити назовні — через вікно з ущільнювальним комплектом, отвір у стіні або в неопалюваний коридор. Без відведення пристрій нагріває кімнату.',
        },
      },
      {
        question: {
          sk: 'Je mobilná klimatizácia hlučná?',
          en: 'Is a portable unit loud?',
          de: 'Ist ein mobiles Gerät laut?',
          uk: 'Чи гучний мобільний кондиціонер?',
        },
        answer: {
          sk: 'Áno, kompresor je v miestnosti: 52 – 60 dB(A) v bežnom režime, čo je hlasnejšie než rozhovor. V nočnom režime väčšina modelov klesne pod 50 dB(A).',
          en: 'Yes, the compressor is in the room: 52 – 60 dB(A) in normal mode, louder than a conversation. In night mode most models drop below 50 dB(A).',
          de: 'Ja, der Verdichter steht im Raum: 52 – 60 dB(A) im Normalbetrieb, lauter als ein Gespräch. Im Nachtmodus fallen die meisten Modelle unter 50 dB(A).',
          uk: 'Так, компресор розташований у кімнаті: 52 – 60 дБ(А) у звичайному режимі, гучніше за розмову. У нічному режимі більшість моделей опускаються нижче 50 дБ(А).',
        },
      },
      {
        question: {
          sk: 'Koľko elektriny spotrebuje?',
          en: 'How much electricity does it use?',
          de: 'Wie viel Strom verbraucht sie?',
          uk: 'Скільки він споживає електроенергії?',
        },
        answer: {
          sk: 'Model 2,6 kW približne 1 kWh za hodinu chodu; letná sezóna pri 8 h denne vyjde na 100 – 130 €.',
          en: 'A 2.6 kW model about 1 kWh per hour of running; a summer season at 8 h a day costs 100 – 130 €.',
          de: 'Ein 2,6-kW-Modell etwa 1 kWh pro Betriebsstunde; eine Sommersaison mit 8 h täglich kostet 100 – 130 €.',
          uk: 'Модель на 2,6 кВт — близько 1 кВт·год за годину роботи; літній сезон по 8 годин на день коштує 100 – 130 €.',
        },
      },
      {
        question: {
          sk: 'Treba vylievať kondenzát?',
          en: 'Do I have to empty condensate?',
          de: 'Muss ich Kondensat ausleeren?',
          uk: 'Чи треба зливати конденсат?',
        },
        answer: {
          sk: 'Modely s automatickým odparovaním pri bežnej vlhkosti nie; pri vlhkom počasí sa nádrž naplní a jednotka sa vypne — vtedy ju vylejte alebo pripojte hadičku do odpadu.',
          en: 'Self-evaporating models normally not; in humid weather the tank fills and the unit stops — then empty it or connect a drain hose.',
          de: 'Modelle mit automatischer Verdunstung bei normaler Feuchte nicht; bei feuchtem Wetter füllt sich der Tank und das Gerät stoppt — dann leeren oder einen Ablaufschlauch anschließen.',
          uk: 'Моделі з самовипаровуванням зазвичай ні; у вологу погоду бак наповнюється і пристрій зупиняється — тоді злийте його або під’єднайте дренажний шланг.',
        },
      },
      {
        question: {
          sk: 'Vrátenie do 14 dní platí aj pri mobilnej klimatizácii?',
          en: 'Does the 14-day return apply to portable units?',
          de: 'Gilt die 14-Tage-Rückgabe auch für mobile Geräte?',
          uk: 'Чи діє 14-денне повернення для мобільних кондиціонерів?',
        },
        answer: {
          sk: 'Áno — ako spotrebiteľ ju môžete vrátiť do 14 dní bez udania dôvodu; zodpovedáte len za zníženie hodnoty nad rámec vyskúšania.',
          en: 'Yes — as a consumer you may return it within 14 days without reason; you are liable only for value loss beyond testing.',
          de: 'Ja — als Verbraucher können Sie sie innerhalb von 14 Tagen ohne Angabe von Gründen zurückgeben; Sie haften nur für Wertverlust über das Ausprobieren hinaus.',
          uk: 'Так — як споживач ви можете повернути пристрій протягом 14 днів без пояснення причин; ви відповідаєте лише за зменшення вартості понад звичайну перевірку.',
        },
      },
    ],
  },

  'tepelne-cerpadla': {
    sk: {
      introHtml:
        '<p>Tepelné čerpadlo vzduch–voda je dnes najrozšírenejší nízkoemisný zdroj tepla pre rodinné domy: z 1 kWh elektriny vyrobí 3,5 – 4,5 kWh tepla, kúri, chladí aj ohrieva vodu a možno naň čerpať dotáciu. V ponuke máme monobloky aj split systémy Daikin a Mitsubishi Electric s výkonom 4 – 16 kW pre domy od 80 do 250 m².</p><p>Pri každom modeli nájdete SCOP a triedu účinnosti pri 35 °C aj 55 °C, maximálnu teplotu vykurovacej vody, hlučnosť vonkajšej jednotky, typ chladiva a GWP. Výkon nechajte navrhnúť podľa tepelnej straty domu — obhliadku a návrh robíme zdarma, montáž vykonávajú naši certifikovaní technici a žiadosť o dotáciu podáme za vás.</p>',
      seoFooterHtml:
        '<h2>Ako tepelné čerpadlo funguje</h2><p>Vonkajšia jednotka odoberá teplo z okolitého vzduchu (aj pri −20 °C ho obsahuje) a kompresor ho „prečerpá“ na vyššiu teplotu do vykurovacej vody. Pomer získaného tepla a spotrebovanej elektriny je COP; jeho ročný priemer SCOP rozhoduje o účte za kúrenie. Čím nižšia teplota vody stačí (podlahové kúrenie 35 °C), tým vyšší SCOP — preto sa čerpadlo najlepšie hodí do novostavieb a zateplených domov.</p><h2>Monoblok alebo split</h2><p><strong>Monoblok</strong> má celý chladiaci okruh vo vonkajšej jednotke a do domu vedie len voda; montáž nevyžaduje zásah do okruhu a nové modely používajú chladivo R290 s GWP 3 a teplotou vody do 75 °C. Treba však chrániť potrubie pred zamrznutím. <strong>Split</strong> má vonkajšiu a vnútornú jednotku spojenú chladivovým potrubím — vnútorná časť sa dá umiestniť kdekoľvek v dome, montáž však musí vykonať certifikovaná osoba a chladivo (spravidla R32) podlieha nariadeniu o F-plynoch.</p><h2>Návrh výkonu</h2><p>Výkon sa určuje podľa tepelnej straty domu pri výpočtovej vonkajšej teplote (na Slovensku −12 až −15 °C): orientačne 40 – 60 W/m² pri novostavbe, 60 – 90 W/m² pri zateplenom staršom dome a 100 W/m² a viac pri nezateplenom. Dom 120 m² s tepelnou stratou 7 kW potrebuje čerpadlo 8 kW s tzv. bivalentným bodom okolo −7 °C, pod ktorým vypomáha elektrická patróna. Predimenzované čerpadlo cykluje a má kratšiu životnosť.</p><h2>Ohrev vody a chladenie</h2><p>Väčšina systémov ohrieva aj teplú vodu v zásobníku 200 – 300 l a v lete dokáže cez podlahové kúrenie alebo fancoily priestory chladiť. Ak máte fotovoltiku, riadenie „smart grid ready“ presmeruje prebytky do zásobníka.</p><h2>Dotácie a náklady</h2><p>Kompletná inštalácia 8 kW systému stojí 9 000 – 14 000 € pred dotáciou; poukážka Zelená domácnostiam a program Obnov dom môžu pokryť podstatnú časť. Ročné náklady na kúrenie a ohrev vody v bežnom rodinnom dome sú 700 – 1 000 €. Podrobnosti v návodoch <a href="/poradna/dotacie-na-tepelne-cerpadla-2026">Dotácie 2026</a> a <a href="/poradna/tepelne-cerpadlo-vs-plynovy-kotol">Tepelné čerpadlo vs. plynový kotol</a>.</p><h2>Servis a záruka</h2><p>Ročná kontrola zahŕňa filter, tlak v systéme, tesnosť okruhu a nastavenie ekvitermnej krivky. Výrobcovia poskytujú pri certifikovanej montáži záruku 3 – 5 rokov, na kompresor často dlhšie.</p>',
    },
    en: {
      introHtml:
        '<p>The air-to-water heat pump is today the most widespread low-emission heat source for family houses: from 1 kWh of electricity it makes 3.5 – 4.5 kWh of heat, it heats, cools and produces hot water, and it qualifies for subsidies. We stock Daikin and Mitsubishi Electric monoblocs and split systems from 4 to 16 kW for houses of 80 to 250 m².</p><p>For each model you find SCOP and energy class at 35 °C and 55 °C, maximum flow temperature, outdoor noise, refrigerant and GWP. Have the capacity sized to the house heat loss — the site visit and design are free, our certified technicians install and we file the subsidy application for you.</p>',
      seoFooterHtml:
        '<h2>How a heat pump works</h2><p>The outdoor unit extracts heat from ambient air (present even at −20 °C) and the compressor "pumps" it to a higher temperature into the heating water. The ratio of heat gained to electricity used is the COP; its seasonal average SCOP decides the heating bill. The lower the water temperature needed (underfloor heating 35 °C), the higher the SCOP — hence heat pumps suit new builds and insulated houses best.</p><h2>Monobloc or split</h2><p>A <strong>monobloc</strong> holds the whole refrigerant circuit in the outdoor unit and only water enters the house; installation needs no work on the circuit and new models use R290 with GWP 3 and flow temperatures up to 75 °C. Piping must be protected from freezing. A <strong>split</strong> has outdoor and indoor units connected by refrigerant piping — the indoor part can go anywhere in the house, but a certified person must install it and the refrigerant (usually R32) falls under the F-gas regulation.</p><h2>Sizing</h2><p>Capacity follows the house heat loss at the design outdoor temperature (−12 to −15 °C in Slovakia): roughly 40 – 60 W/m² for a new build, 60 – 90 W/m² for an insulated older house and 100 W/m² or more uninsulated. A 120 m² house with 7 kW heat loss needs an 8 kW unit with a bivalent point around −7 °C, below which the electric backup heater helps. An oversized unit cycles and lives shorter.</p><h2>Hot water and cooling</h2><p>Most systems also heat domestic hot water in a 200 – 300 l tank and can cool in summer through underfloor circuits or fan coils. With photovoltaics, "smart grid ready" control diverts surplus into the tank.</p><h2>Subsidies and costs</h2><p>A complete 8 kW installation costs 9,000 – 14,000 € before subsidies; the Zelená domácnostiam voucher and the Obnov dom programme can cover a substantial part. Annual heating and hot water costs in a typical family house are 700 – 1,000 €. See the guides <a href="/en/guides/heat-pump-subsidies-2026">Subsidies 2026</a> and <a href="/en/guides/heat-pump-vs-gas-boiler">Heat pump vs. gas boiler</a>.</p><h2>Service and warranty</h2><p>The annual check covers the filter, system pressure, circuit tightness and the heating curve. With certified installation manufacturers give 3 – 5 years guarantee, often longer on the compressor.</p>',
    },
    de: {
      introHtml:
        '<p>Die Luft-Wasser-Wärmepumpe ist heute die verbreitetste emissionsarme Wärmequelle für Einfamilienhäuser: Aus 1 kWh Strom macht sie 3,5 – 4,5 kWh Wärme, sie heizt, kühlt und bereitet Warmwasser und ist förderfähig. Wir führen Monoblock- und Splitsysteme von Daikin und Mitsubishi Electric mit 4 – 16 kW für Häuser von 80 bis 250 m².</p><p>Bei jedem Modell finden Sie SCOP und Energieklasse bei 35 °C und 55 °C, maximale Vorlauftemperatur, Lautstärke des Außengeräts, Kältemittel und GWP. Lassen Sie die Leistung nach der Heizlast auslegen — Ortstermin und Auslegung sind kostenlos, unsere zertifizierten Techniker montieren und den Förderantrag stellen wir für Sie.</p>',
      seoFooterHtml:
        '<h2>So funktioniert die Wärmepumpe</h2><p>Das Außengerät entzieht der Umgebungsluft Wärme (auch bei −20 °C vorhanden) und der Verdichter „pumpt“ sie auf höhere Temperatur ins Heizwasser. Das Verhältnis von gewonnener Wärme zu eingesetztem Strom ist der COP; sein Jahresmittel SCOP bestimmt die Heizkosten. Je niedriger die nötige Wassertemperatur (Fußbodenheizung 35 °C), desto höher der SCOP — deshalb passt die Wärmepumpe am besten in Neubauten und gedämmte Häuser.</p><h2>Monoblock oder Split</h2><p>Der <strong>Monoblock</strong> hat den gesamten Kältekreislauf im Außengerät, ins Haus führt nur Wasser; die Montage erfordert keinen Eingriff in den Kreislauf, neue Modelle nutzen R290 mit GWP 3 und Vorlauf bis 75 °C. Die Leitungen müssen frostgeschützt sein. Das <strong>Splitsystem</strong> verbindet Außen- und Innengerät per Kältemittelleitung — die Inneneinheit kann überall im Haus stehen, montieren darf aber nur eine zertifizierte Person, und das Kältemittel (meist R32) unterliegt der F-Gas-Verordnung.</p><h2>Auslegung</h2><p>Die Leistung folgt der Heizlast bei Norm-Außentemperatur (in der Slowakei −12 bis −15 °C): grob 40 – 60 W/m² im Neubau, 60 – 90 W/m² im gedämmten Altbau und 100 W/m² und mehr ungedämmt. Ein Haus mit 120 m² und 7 kW Heizlast braucht eine 8-kW-Anlage mit Bivalenzpunkt um −7 °C, darunter hilft der Heizstab. Eine überdimensionierte Anlage taktet und lebt kürzer.</p><h2>Warmwasser und Kühlung</h2><p>Die meisten Systeme bereiten auch Warmwasser in einem 200 – 300-l-Speicher und können im Sommer über Fußbodenheizung oder Gebläsekonvektoren kühlen. Mit Photovoltaik leitet eine „Smart-Grid-Ready“-Steuerung Überschüsse in den Speicher.</p><h2>Förderung und Kosten</h2><p>Eine komplette 8-kW-Anlage kostet 9 000 – 14 000 € vor Förderung; der Gutschein Zelená domácnostiam und das Programm Obnov dom können einen wesentlichen Teil decken. Die Jahreskosten für Heizung und Warmwasser im typischen Einfamilienhaus liegen bei 700 – 1 000 €. Details in den Ratgebern <a href="/de/ratgeber/foerderung-waermepumpen-2026">Förderung 2026</a> und <a href="/de/ratgeber/waermepumpe-oder-gaskessel">Wärmepumpe oder Gaskessel</a>.</p><h2>Service und Garantie</h2><p>Die Jahresprüfung umfasst Filter, Systemdruck, Dichtheit und Heizkurve. Bei zertifizierter Montage geben Hersteller 3 – 5 Jahre Garantie, auf den Verdichter oft länger.</p>',
    },
    faq: [
      {
        question: {
          sk: 'Aký výkon potrebujem pre dom 120 m²?',
          en: 'What capacity for a 120 m² house?',
          de: 'Welche Leistung für ein Haus mit 120 m²?',
          uk: 'Яка потужність потрібна для будинку 120 м²?',
        },
        answer: {
          sk: 'Pri zateplenom dome zvyčajne 6 – 8 kW, pri novostavbe 4 – 6 kW, pri nezateplenom 10 – 12 kW. Presný výkon určí tepelná strata — obhliadku robíme zdarma.',
          en: 'Usually 6 – 8 kW for an insulated house, 4 – 6 kW for a new build, 10 – 12 kW uninsulated. The exact figure comes from the heat loss — the site visit is free.',
          de: 'Beim gedämmten Haus meist 6 – 8 kW, im Neubau 4 – 6 kW, ungedämmt 10 – 12 kW. Genau bestimmt es die Heizlast — der Ortstermin ist kostenlos.',
          uk: 'Зазвичай 6 – 8 кВт для утепленого будинку, 4 – 6 кВт для новобудови, 10 – 12 кВт для неутепленого. Точне значення випливає з тепловтрат — виїзд на заміри безкоштовний.',
        },
      },
      {
        question: {
          sk: 'Funguje s radiátormi?',
          en: 'Does it work with radiators?',
          de: 'Funktioniert sie mit Heizkörpern?',
          uk: 'Чи працює він із радіаторами?',
        },
        answer: {
          sk: 'Áno, ak radiátory vykúria dom pri 45 – 55 °C. Modely s R290 dosahujú až 75 °C, no účinnosť pri vysokej teplote klesá; často stačí zväčšiť pár radiátorov.',
          en: 'Yes, if the radiators heat the house at 45 – 55 °C. R290 models reach 75 °C, but efficiency drops at high temperatures; enlarging a few radiators often suffices.',
          de: 'Ja, wenn die Heizkörper das Haus bei 45 – 55 °C warm bekommen. R290-Modelle erreichen 75 °C, die Effizienz sinkt aber bei hoher Temperatur; oft reicht es, einige Heizkörper zu vergrößern.',
          uk: 'Так, якщо радіатори опалюють будинок за 45 – 55 °C. Моделі на R290 досягають 75 °C, але за високих температур ефективність падає; часто достатньо збільшити кілька радіаторів.',
        },
      },
      {
        question: {
          sk: 'Ako hlučná je vonkajšia jednotka?',
          en: 'How loud is the outdoor unit?',
          de: 'Wie laut ist das Außengerät?',
          uk: 'Наскільки гучний зовнішній блок?',
        },
        answer: {
          sk: '48 – 55 dB(A) v 1 m pri plnom výkone, v tichom režime 40 – 45 dB(A). Odporúčame odstup 3 m od okien spálne a susedov; návrh umiestnenia je súčasťou obhliadky.',
          en: "48 – 55 dB(A) at 1 m at full load, 40 – 45 dB(A) in quiet mode. We recommend 3 m from bedroom and neighbours' windows; placement is part of the site visit.",
          de: '48 – 55 dB(A) in 1 m bei Volllast, 40 – 45 dB(A) im Flüstermodus. Wir empfehlen 3 m Abstand zu Schlafzimmer- und Nachbarfenstern; die Aufstellung planen wir beim Ortstermin.',
          uk: '48 – 55 дБ(А) на відстані 1 м за повного навантаження, 40 – 45 дБ(А) у тихому режимі. Радимо 3 м від вікон спальні та сусідів; розміщення визначаємо під час виїзду на заміри.',
        },
      },
      {
        question: {
          sk: 'Ako dlho trvá montáž?',
          en: 'How long does installation take?',
          de: 'Wie lange dauert die Montage?',
          uk: 'Скільки триває монтаж?',
        },
        answer: {
          sk: 'Výmena kotla za tepelné čerpadlo v bežnom dome trvá 2 – 3 pracovné dni vrátane hydrauliky, elektro a uvedenia do prevádzky. Termín dohodneme do 3 pracovných dní od zaplatenia.',
          en: 'Replacing a boiler with a heat pump in a typical house takes 2 – 3 working days including hydraulics, electrics and commissioning. We agree the date within 3 business days of payment.',
          de: 'Der Tausch eines Kessels gegen eine Wärmepumpe dauert im typischen Haus 2 – 3 Werktage inklusive Hydraulik, Elektrik und Inbetriebnahme. Den Termin vereinbaren wir innerhalb von 3 Werktagen nach Zahlung.',
          uk: 'Заміна котла тепловим насосом у типовому будинку триває 2 – 3 робочі дні разом із гідравлікою, електрикою та введенням в експлуатацію. Термін узгоджуємо протягом 3 робочих днів після оплати.',
        },
      },
      {
        question: {
          sk: 'Vybavíte dotáciu za mňa?',
          en: 'Do you handle the subsidy for me?',
          de: 'Kümmern Sie sich um die Förderung?',
          uk: 'Чи оформлюєте ви субсидію за мене?',
        },
        answer: {
          sk: 'Áno. Sme registrovaný zhotoviteľ Zelenej domácnostiam — žiadosť o poukážku podáme my a uplatníme ju priamo na faktúre.',
          en: 'Yes. We are a registered Zelená domácnostiam contractor — we file the voucher application and apply it directly on the invoice.',
          de: 'Ja. Wir sind registrierter Betrieb von Zelená domácnostiam — den Gutscheinantrag stellen wir und verrechnen ihn direkt auf der Rechnung.',
          uk: 'Так. Ми зареєстрований виконавець програми Zelená domácnostiam — подаємо заявку на ваучер і зараховуємо його безпосередньо в рахунок.',
        },
      },
    ],
  },

  'vetranie-rekuperacia': {
    sk: {
      introHtml:
        '<p>Rekuperačná jednotka privádza do domu čerstvý filtrovaný vzduch a odovzdáva mu teplo z odpadového vzduchu — až 90 % tepla zostane doma. V zateplených domoch a bytoch s tesnými oknami je riadené vetranie jediný spôsob, ako udržať nízku vlhkosť a CO₂ bez otvárania okien a strát tepla.</p><p>Ponúkame centrálne jednotky pre rodinné domy (200 – 500 m³/h) aj decentrálne jednotky do steny pre jednotlivé miestnosti a byty. Pri každej uvádzame účinnosť rekuperácie, prietok, hlučnosť, triedu filtrov a spotrebu; k centrálnym jednotkám navrhneme rozvody a montáž.</p>',
      seoFooterHtml:
        '<h2>Prečo riadené vetranie</h2><p>Štvorčlenná domácnosť vyprodukuje denne 10 – 15 litrov vodnej pary a v spálni bez vetrania stúpne CO₂ cez noc na 2 000 – 3 000 ppm — dvojnásobok odporúčaného maxima. Vetranie oknom to rieši za cenu úniku tepla: v zime uniká oknom až 30 % tepelných strát domu. Rekuperácia vymení vzduch kontinuálne, teplo vráti a navyše filtruje peľ a prach (filtre ISO ePM1 zachytia väčšinu jemných častíc).</p><h2>Centrálna alebo decentrálna</h2><p><strong>Centrálna jednotka</strong> je v technickej miestnosti alebo podkroví a rozvodmi privádza vzduch do obytných miestností a odvádza z kuchyne, kúpeľne a WC. Účinnosť 85 – 93 %, hlučnosť v miestnostiach pod 25 dB(A), možnosť predohrevu alebo chladenia. Vyžaduje projekt a rozvody — ideálne pri stavbe alebo rekonštrukcii. <strong>Decentrálna jednotka</strong> sa osadí do otvoru v obvodovej stene jednej miestnosti (priemer 160 – 200 mm), pracuje v pároch alebo s regeneračným výmenníkom; účinnosť 75 – 85 %, montáž za pol dňa, vhodná do bytov a pri dodatočnej inštalácii.</p><h2>Ako zvoliť výkon</h2><p>Počítajte s výmenou 0,3 – 0,5 objemu domu za hodinu alebo 25 – 30 m³/h na osobu; dom 120 m² s výškou 2,6 m potrebuje 150 – 250 m³/h. Jednotku voľte tak, aby v bežnom režime bežala na 40 – 60 % výkonu — je tichšia a filtre vydržia dlhšie.</p><h2>Prevádzka a údržba</h2><p>Spotreba centrálnej jednotky je 20 – 60 W, ročne okolo 40 – 60 € elektriny, pričom ušetrí 1 500 – 3 000 kWh tepla. Filtre sa menia každých 3 – 6 mesiacov (sada 20 – 40 €), výmenník sa čistí raz za 2 roky. Entalpický výmenník vracia aj vlhkosť a bráni presušeniu vzduchu v zime.</p><h2>Rekuperácia a klimatizácia spolu</h2><p>Rekuperačná jednotka vetrá, ale nechladí; v lete ju dopĺňa nástenná alebo kanálová klimatizácia. Naopak, klimatizácia neprivádza čerstvý vzduch — obe zariadenia sa dopĺňajú a často ich montujeme spolu.</p>',
    },
    en: {
      introHtml:
        '<p>A heat-recovery ventilation unit brings fresh, filtered air into the house and transfers heat from the exhaust air to it — up to 90 % of the heat stays inside. In insulated houses and flats with tight windows, controlled ventilation is the only way to keep humidity and CO₂ low without opening windows and losing heat.</p><p>We offer central units for family houses (200 – 500 m³/h) and decentralised through-the-wall units for single rooms and flats. For each we list recovery efficiency, airflow, noise, filter class and consumption; for central units we design the ductwork and install.</p>',
      seoFooterHtml:
        "<h2>Why controlled ventilation</h2><p>A family of four produces 10 – 15 litres of water vapour a day and CO₂ in an unventilated bedroom rises overnight to 2,000 – 3,000 ppm — twice the recommended maximum. Window ventilation solves it at the cost of heat: in winter up to 30 % of a house's heat loss escapes through windows. Heat recovery exchanges the air continuously, returns the heat and also filters pollen and dust (ISO ePM1 filters catch most fine particles).</p><h2>Central or decentralised</h2><p>A <strong>central unit</strong> sits in the utility room or attic and supplies living rooms and extracts from kitchen, bathroom and WC through ducts. Efficiency 85 – 93 %, room noise below 25 dB(A), optional pre-heating or cooling. It needs a design and ducts — ideal during construction or renovation. A <strong>decentralised unit</strong> is fitted in a hole in the external wall of one room (160 – 200 mm), working in pairs or with a regenerative exchanger; efficiency 75 – 85 %, half a day to install, suited to flats and retrofits.</p><h2>How to size</h2><p>Allow 0.3 – 0.5 air changes per hour or 25 – 30 m³/h per person; a 120 m² house with 2.6 m ceilings needs 150 – 250 m³/h. Choose the unit so it runs at 40 – 60 % in normal mode — quieter and filters last longer.</p><h2>Running and maintenance</h2><p>A central unit draws 20 – 60 W, about 40 – 60 € of electricity a year, while saving 1,500 – 3,000 kWh of heat. Filters are replaced every 3 – 6 months (set 20 – 40 €), the exchanger cleaned every 2 years. An enthalpy exchanger also returns moisture and prevents dry winter air.</p><h2>Ventilation and air conditioning together</h2><p>A recovery unit ventilates but does not cool; in summer a wall or ducted air conditioner complements it. Conversely, air conditioning brings no fresh air — the two complement each other and we often install them together.</p>",
    },
    de: {
      introHtml:
        '<p>Eine Lüftungsanlage mit Wärmerückgewinnung führt dem Haus frische, gefilterte Luft zu und überträgt ihr die Wärme der Abluft — bis zu 90 % der Wärme bleiben im Haus. In gedämmten Häusern und Wohnungen mit dichten Fenstern ist kontrollierte Lüftung der einzige Weg, Feuchte und CO₂ niedrig zu halten, ohne Fenster zu öffnen und Wärme zu verlieren.</p><p>Wir bieten zentrale Geräte für Einfamilienhäuser (200 – 500 m³/h) und dezentrale Wandgeräte für einzelne Räume und Wohnungen. Bei jedem nennen wir Wärmerückgewinnungsgrad, Volumenstrom, Lautstärke, Filterklasse und Verbrauch; zu zentralen Geräten planen wir Kanäle und Montage.</p>',
      seoFooterHtml:
        '<h2>Warum kontrollierte Lüftung</h2><p>Ein Vier-Personen-Haushalt erzeugt täglich 10 – 15 Liter Wasserdampf, und im ungelüfteten Schlafzimmer steigt das CO₂ über Nacht auf 2 000 – 3 000 ppm — das Doppelte des empfohlenen Maximums. Fensterlüften löst das auf Kosten der Wärme: Im Winter entweichen bis zu 30 % der Wärmeverluste durchs Fenster. Wärmerückgewinnung tauscht die Luft kontinuierlich, gibt die Wärme zurück und filtert zudem Pollen und Staub (ISO-ePM1-Filter halten die meisten Feinpartikel zurück).</p><h2>Zentral oder dezentral</h2><p>Das <strong>zentrale Gerät</strong> steht im Technikraum oder Dachboden und versorgt Wohnräume über Kanäle, abgesaugt wird in Küche, Bad und WC. Wirkungsgrad 85 – 93 %, Lautstärke in den Räumen unter 25 dB(A), optional Vorheizung oder Kühlung. Es braucht Planung und Kanäle — ideal bei Neubau oder Sanierung. Das <strong>dezentrale Gerät</strong> sitzt in einer Öffnung der Außenwand eines Raums (160 – 200 mm), arbeitet paarweise oder mit Regenerativ-Wärmetauscher; Wirkungsgrad 75 – 85 %, Montage in einem halben Tag, geeignet für Wohnungen und Nachrüstung.</p><h2>Auslegung</h2><p>Rechnen Sie mit 0,3 – 0,5 Luftwechseln pro Stunde oder 25 – 30 m³/h pro Person; ein Haus mit 120 m² und 2,6 m Höhe braucht 150 – 250 m³/h. Wählen Sie das Gerät so, dass es im Normalbetrieb bei 40 – 60 % läuft — leiser, und Filter halten länger.</p><h2>Betrieb und Wartung</h2><p>Ein zentrales Gerät nimmt 20 – 60 W auf, jährlich rund 40 – 60 € Strom, spart aber 1 500 – 3 000 kWh Wärme. Filter werden alle 3 – 6 Monate gewechselt (Satz 20 – 40 €), der Wärmetauscher alle 2 Jahre gereinigt. Ein Enthalpie-Tauscher gibt auch Feuchte zurück und verhindert trockene Winterluft.</p><h2>Lüftung und Klimaanlage zusammen</h2><p>Die Lüftungsanlage lüftet, kühlt aber nicht; im Sommer ergänzt sie eine Wand- oder Kanalklimaanlage. Umgekehrt bringt die Klimaanlage keine Frischluft — beide ergänzen sich, und wir montieren sie oft gemeinsam.</p>',
    },
    faq: [
      {
        question: {
          sk: 'Dá sa rekuperácia dodatočne namontovať do bytu?',
          en: 'Can heat recovery be retrofitted in a flat?',
          de: 'Lässt sich Wärmerückgewinnung in einer Wohnung nachrüsten?',
          uk: 'Чи можна встановити рекуперацію в готовій квартирі?',
        },
        answer: {
          sk: 'Áno, decentrálnymi jednotkami do obvodovej steny — bez rozvodov, jeden otvor na miestnosť. Montáž trvá pol dňa.',
          en: 'Yes, with decentralised units in the external wall — no ducts, one opening per room. Installation takes half a day.',
          de: 'Ja, mit dezentralen Geräten in der Außenwand — ohne Kanäle, eine Öffnung pro Raum. Montage in einem halben Tag.',
          uk: 'Так, за допомогою децентралізованих блоків у зовнішній стіні — без повітроводів, один отвір на кімнату. Монтаж триває пів дня.',
        },
      },
      {
        question: {
          sk: 'Je rekuperácia hlučná?',
          en: 'Is it noisy?',
          de: 'Ist die Anlage laut?',
          uk: 'Чи шумна рекуперація?',
        },
        answer: {
          sk: 'Centrálna jednotka je v technickej miestnosti; v izbách je hluk pod 25 dB(A). Decentrálne jednotky majú v nízkom stupni 17 – 22 dB(A).',
          en: 'A central unit sits in the utility room; in rooms noise is below 25 dB(A). Decentralised units run at 17 – 22 dB(A) on low.',
          de: 'Das zentrale Gerät steht im Technikraum; in den Zimmern liegt der Pegel unter 25 dB(A). Dezentrale Geräte haben in niedriger Stufe 17 – 22 dB(A).',
          uk: 'Центральний блок стоїть у технічному приміщенні; у кімнатах рівень шуму нижчий за 25 дБ(А). Децентралізовані блоки на низькій швидкості працюють на рівні 17 – 22 дБ(А).',
        },
      },
      {
        question: {
          sk: 'Ako často meniť filtre?',
          en: 'How often to change filters?',
          de: 'Wie oft Filter wechseln?',
          uk: 'Як часто міняти фільтри?',
        },
        answer: {
          sk: 'Každé 3 – 6 mesiacov podľa prašnosti prostredia; jednotka na výmenu upozorní. Sada filtrov stojí 20 – 40 €.',
          en: 'Every 3 – 6 months depending on dust; the unit signals when. A filter set costs 20 – 40 €.',
          de: 'Alle 3 – 6 Monate je nach Staubbelastung; das Gerät meldet den Wechsel. Ein Filtersatz kostet 20 – 40 €.',
          uk: 'Кожні 3 – 6 місяців залежно від запиленості; пристрій сам сигналізує. Комплект фільтрів коштує 20 – 40 €.',
        },
      },
      {
        question: {
          sk: 'Vysúša rekuperácia vzduch v zime?',
          en: 'Does it dry the air in winter?',
          de: 'Trocknet sie im Winter die Luft aus?',
          uk: 'Чи пересушує вона повітря взимку?',
        },
        answer: {
          sk: 'Štandardný výmenník áno, mierne. Entalpický výmenník vracia späť aj vlhkosť a udrží 40 – 50 % relatívnej vlhkosti.',
          en: 'A standard exchanger slightly, yes. An enthalpy exchanger returns moisture and keeps 40 – 50 % relative humidity.',
          de: 'Ein Standard-Tauscher leicht, ja. Ein Enthalpie-Tauscher gibt Feuchte zurück und hält 40 – 50 % relative Feuchte.',
          uk: 'Стандартний теплообмінник — трохи так. Ентальпійний теплообмінник повертає вологу і підтримує відносну вологість 40 – 50 %.',
        },
      },
      {
        question: {
          sk: 'Koľko elektriny spotrebuje?',
          en: 'How much electricity does it use?',
          de: 'Wie viel Strom verbraucht sie?',
          uk: 'Скільки він споживає електроенергії?',
        },
        answer: {
          sk: 'Centrálna jednotka 20 – 60 W trvalo, ročne 40 – 60 €; ušetrí pritom 1 500 – 3 000 kWh tepla.',
          en: 'A central unit 20 – 60 W continuously, 40 – 60 € a year; it saves 1,500 – 3,000 kWh of heat.',
          de: 'Ein zentrales Gerät 20 – 60 W dauerhaft, 40 – 60 € pro Jahr; es spart 1 500 – 3 000 kWh Wärme.',
          uk: 'Центральний блок — 20 – 60 Вт постійно, тобто 40 – 60 € на рік; при цьому він заощаджує 1 500 – 3 000 кВт·год тепла.',
        },
      },
    ],
  },
};
