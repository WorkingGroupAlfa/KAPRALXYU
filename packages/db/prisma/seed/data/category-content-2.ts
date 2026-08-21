import type { CategoryContent } from './category-content.js';

/**
 * Long-form category copy, part 2: heating, water heaters, accessories, services.
 * SK is primary; EN/DE are translations (REVIEW: native check). Figures are mid-2026 orientation
 * values (REVIEW: facts).
 */
export const categoryContent2: Record<string, Omit<CategoryContent, 'uk'>> = {
  vykurovanie: {
    sk: {
      introHtml:
        '<p>Elektrické vykurovanie má zmysel tam, kde nie je plyn ani miesto na tepelné čerpadlo: chaty, prístavby, kúpeľne, kancelárie alebo ako doplnok k hlavnému zdroju. V kategórii nájdete infrapanely, elektrické konvektory a olejové radiátory s výkonom 500 – 2 500 W, s termostatom, týždenným programom a často aj Wi‑Fi.</p><p>Pri každom zariadení uvádzame príkon, odporúčanú plochu, spôsob regulácie a hlučnosť. Elektrina je najdrahšia energia na kúrenie — preto pri každom modeli nájdete odkaz na výpočet nákladov a pri väčších priestoroch odporúčame zvážiť <a href="/klimatizacie/nastenne">klimatizáciu s tepelným čerpadlom</a>, ktorá kúri s trojnásobne nižšou spotrebou.</p>',
      seoFooterHtml:
        '<h2>Infrapanel, konvektor alebo olejový radiátor</h2><p><strong>Infrapanel</strong> vyžaruje teplo priamo na predmety a ľudí; miestnosť sa zdá teplá pri nižšej teplote vzduchu, čo šetrí 10 – 15 % energie. Hodí sa nad pracovný stôl, do kúpeľne (verzia s ohrevom zrkadla) alebo do vysokých priestorov. <strong>Konvektor</strong> ohrieva vzduch a rýchlo vykúri celú miestnosť; moderné modely s elektronickým termostatom udržia teplotu s presnosťou 0,2 °C. <strong>Olejový radiátor</strong> hreje zotrvačne a ticho, po vypnutí ešte dlho sála — vhodný do spálne, no pomalý na rozkúrenie.</p><h2>Ako zvoliť výkon</h2><p>Pre zateplené priestory počítajte 40 – 60 W/m², pre bežný starší dom 80 – 100 W/m², pre nezateplenú chatu alebo garáž 120 – 150 W/m². Miestnosť 15 m² v zateplenom byte teda vykúri panel 750 – 1 000 W, chatová izba rovnakej veľkosti potrebuje 2 000 W. Radšej dva menšie zdroje na protiľahlých stenách než jeden veľký.</p><h2>Regulácia rozhoduje o účte</h2><p>Každý stupeň nižšej teploty ušetrí 6 % energie a týždenný program s útlmom cez deň a v noci ušetrí ďalších 15 – 25 %. Modely s Wi‑Fi umožňujú zapnúť kúrenie na chate hodinu pred príchodom a sledovať spotrebu; snímač otvoreného okna preruší kúrenie pri vetraní.</p><h2>Náklady na prevádzku</h2><p>Pri cene elektriny okolo 0,20 €/kWh <!-- REVIEW: facts --> stojí hodina prevádzky 1 000 W zariadenia 0,20 €. Miestnosť s potrebou 4 000 kWh tepla ročne tak vyjde na 800 € — klimatizácia s SCOP 4 by rovnaké teplo dodala za 200 €. Preto priame elektrické kúrenie odporúčame ako doplnok, na krátkodobo používané priestory alebo tam, kde inštalácia tepelného čerpadla nie je možná.</p><h2>Bezpečnosť a montáž</h2><p>Zariadenia s krytím IP24 a vyššie sú vhodné do kúpeľne mimo zóny 1; infrapanely a konvektory montujte podľa návodu s predpísanými odstupmi. Väčšina modelov sa zapája do zásuvky 230 V; pri viacerých zariadeniach v jednom okruhu overte istič (16 A = max. 3 500 W).</p>',
    },
    en: {
      introHtml:
        '<p>Electric heating makes sense where there is no gas and no room for a heat pump: cottages, extensions, bathrooms, offices or as a supplement to the main source. This category holds infrared panels, electric convectors and oil-filled radiators of 500 – 2,500 W with thermostat, weekly programme and often Wi‑Fi.</p><p>For each unit we list input power, recommended area, control type and noise. Electricity is the most expensive heating energy — so every model links to a cost calculation and for larger spaces we suggest considering an <a href="/en/air-conditioning/wall-mounted">air conditioner with heat pump</a>, which heats with a third of the consumption.</p>',
      seoFooterHtml:
        '<h2>Infrared panel, convector or oil radiator</h2><p>An <strong>infrared panel</strong> radiates heat directly onto objects and people; the room feels warm at a lower air temperature, saving 10 – 15 % energy. Suited above a desk, in a bathroom (mirror version) or in tall spaces. A <strong>convector</strong> heats the air and warms the whole room quickly; modern models with electronic thermostat hold temperature to 0.2 °C. An <strong>oil radiator</strong> heats with inertia and silently, radiating long after switch-off — good for a bedroom, but slow to warm up.</p><h2>How to size</h2><p>Allow 40 – 60 W/m² for insulated spaces, 80 – 100 W/m² for an ordinary older house, 120 – 150 W/m² for an uninsulated cottage or garage. A 15 m² room in an insulated flat is heated by a 750 – 1,000 W panel; a cottage room of the same size needs 2,000 W. Prefer two smaller sources on opposite walls to one large one.</p><h2>Control decides the bill</h2><p>Each degree lower saves 6 % energy and a weekly programme with day and night setback saves another 15 – 25 %. Wi‑Fi models let you switch on the cottage heating an hour before arrival and watch consumption; an open-window sensor pauses heating while airing.</p><h2>Running costs</h2><p>At about 0.20 €/kWh <!-- REVIEW: facts --> an hour of a 1,000 W unit costs 0.20 €. A room needing 4,000 kWh of heat a year thus costs 800 € — an air conditioner with SCOP 4 would deliver the same heat for 200 €. That is why we recommend direct electric heating as a supplement, for briefly used spaces or where a heat pump cannot be installed.</p><h2>Safety and installation</h2><p>Units rated IP24 or higher suit bathrooms outside zone 1; mount panels and convectors with the prescribed clearances. Most models plug into a 230 V socket; with several units on one circuit check the breaker (16 A = max. 3,500 W).</p>',
    },
    de: {
      introHtml:
        '<p>Elektroheizung ist sinnvoll, wo es kein Gas und keinen Platz für eine Wärmepumpe gibt: Ferienhäuser, Anbauten, Bäder, Büros oder als Ergänzung zur Hauptheizung. In der Kategorie finden Sie Infrarotpaneele, Elektrokonvektoren und Ölradiatoren mit 500 – 2 500 W, mit Thermostat, Wochenprogramm und oft WLAN.</p><p>Bei jedem Gerät nennen wir Leistungsaufnahme, empfohlene Fläche, Regelung und Lautstärke. Strom ist die teuerste Heizenergie — deshalb finden Sie bei jedem Modell einen Link zur Kostenrechnung, und für größere Räume empfehlen wir eine <a href="/de/klimaanlagen/wandgeraete">Klimaanlage mit Wärmepumpe</a>, die mit einem Drittel des Verbrauchs heizt.</p>',
      seoFooterHtml:
        '<h2>Infrarotpaneel, Konvektor oder Ölradiator</h2><p>Das <strong>Infrarotpaneel</strong> strahlt Wärme direkt auf Gegenstände und Personen; der Raum wirkt bei niedrigerer Lufttemperatur warm, das spart 10 – 15 % Energie. Passend über dem Schreibtisch, im Bad (Spiegelversion) oder in hohen Räumen. Der <strong>Konvektor</strong> erwärmt die Luft und heizt den Raum schnell; moderne Modelle mit elektronischem Thermostat halten die Temperatur auf 0,2 °C. Der <strong>Ölradiator</strong> heizt träge und leise und strahlt nach dem Abschalten lange nach — gut fürs Schlafzimmer, aber langsam beim Aufheizen.</p><h2>Auslegung</h2><p>Rechnen Sie 40 – 60 W/m² für gedämmte Räume, 80 – 100 W/m² für ein normales älteres Haus, 120 – 150 W/m² für ein ungedämmtes Ferienhaus oder eine Garage. Ein 15-m²-Raum in einer gedämmten Wohnung braucht ein Paneel mit 750 – 1 000 W, ein gleich großes Ferienhauszimmer 2 000 W. Lieber zwei kleinere Quellen an gegenüberliegenden Wänden als eine große.</p><h2>Die Regelung entscheidet</h2><p>Jedes Grad weniger spart 6 % Energie, ein Wochenprogramm mit Tag- und Nachtabsenkung weitere 15 – 25 %. WLAN-Modelle schalten die Heizung im Ferienhaus eine Stunde vor Ankunft ein und zeigen den Verbrauch; ein Fenster-offen-Sensor unterbricht beim Lüften.</p><h2>Betriebskosten</h2><p>Bei rund 0,20 €/kWh <!-- REVIEW: facts --> kostet eine Betriebsstunde eines 1 000-W-Geräts 0,20 €. Ein Raum mit 4 000 kWh Wärmebedarf pro Jahr kostet damit 800 € — eine Klimaanlage mit SCOP 4 liefert dieselbe Wärme für 200 €. Deshalb empfehlen wir direkte Elektroheizung als Ergänzung, für kurz genutzte Räume oder wo keine Wärmepumpe möglich ist.</p><h2>Sicherheit und Montage</h2><p>Geräte mit IP24 und höher eignen sich fürs Bad außerhalb von Zone 1; Paneele und Konvektoren mit den vorgeschriebenen Abständen montieren. Die meisten Modelle werden an 230 V angeschlossen; bei mehreren Geräten an einem Stromkreis die Absicherung prüfen (16 A = max. 3 500 W).</p>',
    },
    faq: [
      {
        question: {
          sk: 'Je infrapanel úspornejší než konvektor?',
          en: 'Is an infrared panel more economical than a convector?',
          de: 'Ist ein Infrarotpaneel sparsamer als ein Konvektor?',
          uk: 'Чи економніша інфрачервона панель за конвектор?',
        },
        answer: {
          sk: 'Oba premenia 1 kWh elektriny na 1 kWh tepla; panel však hreje priamo ľudí, takže postačí nižšia teplota vzduchu — úspora 10 – 15 % v miestnostiach, kde sa zdržiavate na jednom mieste.',
          en: 'Both turn 1 kWh of electricity into 1 kWh of heat; the panel warms people directly, so a lower air temperature suffices — 10 – 15 % saving where you stay in one spot.',
          de: 'Beide machen aus 1 kWh Strom 1 kWh Wärme; das Paneel wärmt Personen direkt, sodass eine niedrigere Lufttemperatur reicht — 10 – 15 % Ersparnis, wo man an einem Platz bleibt.',
          uk: 'Обидва перетворюють 1 кВт·год електроенергії на 1 кВт·год тепла; панель гріє безпосередньо людей, тому вистачає нижчої температури повітря — економія 10 – 15 %, якщо ви перебуваєте на одному місці.',
        },
      },
      {
        question: {
          sk: 'Koľko stojí kúrenie elektrinou v miestnosti 20 m²?',
          en: 'What does electric heating of a 20 m² room cost?',
          de: 'Was kostet Elektroheizung für 20 m²?',
          uk: 'Скільки коштує електричне опалення кімнати 20 м²?',
        },
        answer: {
          sk: 'Pri potrebe okolo 2 500 kWh za sezónu a cene 0,20 €/kWh približne 500 €; klimatizácia s SCOP 4 by vyšla na 125 €.',
          en: 'With about 2,500 kWh per season at 0.20 €/kWh roughly 500 €; an air conditioner with SCOP 4 would cost 125 €.',
          de: 'Bei rund 2 500 kWh pro Saison und 0,20 €/kWh etwa 500 €; eine Klimaanlage mit SCOP 4 käme auf 125 €.',
          uk: 'За приблизно 2 500 кВт·год на сезон і ціни 0,20 €/кВт·год — близько 500 €; кондиціонер зі SCOP 4 коштував би 125 €.',
        },
      },
      {
        question: {
          sk: 'Môžem dať konvektor do kúpeľne?',
          en: 'Can a convector go in the bathroom?',
          de: 'Darf ein Konvektor ins Bad?',
          uk: 'Чи можна ставити конвектор у ванній?',
        },
        answer: {
          sk: 'Áno, ak má krytie IP24 a montuje sa mimo zóny 1 (mimo dosahu vane a sprchy). Odporúčame pevné pripojenie bez zásuvky.',
          en: 'Yes, if rated IP24 and mounted outside zone 1 (out of reach of bath and shower). We recommend a fixed connection without a socket.',
          de: 'Ja, mit Schutzart IP24 und Montage außerhalb von Zone 1 (außer Reichweite von Wanne und Dusche). Wir empfehlen Festanschluss ohne Steckdose.',
          uk: 'Так, якщо він має ступінь захисту IP24 і встановлений поза зоною 1 (поза досяжністю з ванни й душу). Радимо стаціонарне підключення без розетки.',
        },
      },
      {
        question: {
          sk: 'Zvládne panel vykúriť chatu?',
          en: 'Can a panel heat a cottage?',
          de: 'Reicht ein Paneel für ein Ferienhaus?',
          uk: 'Чи може панель опалювати дачу?',
        },
        answer: {
          sk: 'Na temperovanie a víkendové kúrenie áno; pri nezateplenej chate počítajte 120 – 150 W/m² a diaľkové zapnutie cez Wi‑Fi hodinu pred príchodom.',
          en: 'For frost protection and weekend heating yes; in an uninsulated cottage allow 120 – 150 W/m² and remote switch-on via Wi‑Fi an hour before arrival.',
          de: 'Zum Temperieren und Wochenendheizen ja; im ungedämmten Ferienhaus 120 – 150 W/m² rechnen und per WLAN eine Stunde vor Ankunft einschalten.',
          uk: 'Для захисту від замерзання та опалення на вихідних — так; у неутепленій дачі закладайте 120 – 150 Вт/м² і дистанційне вмикання через Wi‑Fi за годину до приїзду.',
        },
      },
      {
        question: {
          sk: 'Potrebujem elektrikára?',
          en: 'Do I need an electrician?',
          de: 'Brauche ich einen Elektriker?',
          uk: 'Чи потрібен електрик?',
        },
        answer: {
          sk: 'Zariadenia do 2 000 W sa zapájajú do bežnej zásuvky. Pevné pripojenie v kúpeľni alebo viac zariadení na jednom okruhu nechajte na elektrikára.',
          en: 'Units up to 2,000 W plug into a normal socket. Fixed bathroom wiring or several units on one circuit should be done by an electrician.',
          de: 'Geräte bis 2 000 W kommen an eine normale Steckdose. Festanschluss im Bad oder mehrere Geräte an einem Stromkreis überlassen Sie dem Elektriker.',
          uk: 'Пристрої до 2 000 Вт вмикаються у звичайну розетку. Стаціонарну проводку у ванній або кілька пристроїв на одній лінії має робити електрик.',
        },
      },
    ],
  },

  'ohrievace-vody': {
    sk: {
      introHtml:
        '<p>Teplá voda tvorí v domácnosti 15 – 25 % spotreby energie, preto sa výber ohrievača oplatí premyslieť. V kategórii nájdete elektrické zásobníkové ohrievače 50 – 200 l, prietokové ohrievače pre jedno odberné miesto a tepelné čerpadlá na ohrev vody, ktoré spotrebujú o 60 – 70 % menej elektriny než klasický bojler.</p><p>Pri každom zariadení uvádzame objem, príkon, triedu energetickej účinnosti a záťažový profil (M, L, XL), podľa ktorého zvolíte veľkosť pre počet osôb. Montáž a výmenu starého bojlera zabezpečíme vrátane pripojenia na vodu a elektrinu.</p>',
      seoFooterHtml:
        '<h2>Zásobníkový, prietokový alebo tepelné čerpadlo</h2><p><strong>Zásobníkový ohrievač</strong> (bojler) ohreje vodu vopred a drží ju v izolovanej nádrži; 80 l stačí pre 2 osoby, 120 l pre 3 – 4, 200 l pre 5 a viac. Výhodou je nízky príkon (2 kW) a možnosť ohrevu v nočnej tarife. <strong>Prietokový ohrievač</strong> ohrieva vodu okamžite pri odbere; je malý a bez strát v zásobníku, potrebuje však vysoký príkon (5,5 – 24 kW) a trojfázovú prípojku pri sprche. Hodí sa na umývadlo v garáži alebo chate. <strong>Tepelné čerpadlo na ohrev vody</strong> odoberá teplo zo vzduchu v technickej miestnosti a ohreje 200 – 300 l s COP okolo 3 — účet za teplú vodu klesne na tretinu a miestnosť zároveň odvlhčuje.</p><h2>Ako zvoliť objem</h2><p>Počítajte 40 – 50 l teplej vody (60 °C) na osobu a deň pri sprchovaní, 80 – 100 l pri kúpaní vo vani. Nádrž zvoľte skôr väčšiu — ohriata voda v dobre izolovanom zásobníku stráca len 0,5 – 1 kWh denne, kým nedostatok teplej vody rieši nič. Záťažový profil na štítku (M ≈ 2 osoby, L ≈ 3 – 4, XL ≈ 5+) je najlepší orientačný údaj.</p><h2>Prevádzkové náklady</h2><p>Štvorčlenná rodina spotrebuje ročne okolo 2 500 kWh na ohrev vody. V elektrickom bojleri je to približne 500 € <!-- REVIEW: facts -->, v tepelnom čerpadle na ohrev vody 150 – 180 €. Rozdiel v cene (bojler 300 – 500 € vs. tepelné čerpadlo 1 500 – 2 500 €) sa vráti za 4 – 6 rokov; s fotovoltikou rýchlejšie.</p><h2>Životnosť a údržba</h2><p>Smaltovaná nádrž s horčíkovou anódou vydrží 10 – 15 rokov, ak anódu meníte každé 2 – 3 roky (pri tvrdej vode častejšie). Nerezové nádrže anódu nepotrebujú. Odporúčame raz ročne skontrolovať poistný ventil a pri tvrdej vode odvápniť výhrevné teleso.</p><h2>Legionella a teplota</h2><p>Vodu udržiavajte aspoň na 55 – 60 °C alebo využite týždennú termickú dezinfekciu, ktorú majú moderné ohrievače v programe; pri tepelných čerpadlách ju zabezpečí elektrická patróna.</p>',
    },
    en: {
      introHtml:
        "<p>Hot water accounts for 15 – 25 % of a household's energy, so the choice of heater deserves thought. This category holds electric storage heaters of 50 – 200 l, instantaneous heaters for a single tap and hot-water heat pumps that use 60 – 70 % less electricity than a classic boiler.</p><p>For each unit we list volume, input power, energy class and load profile (M, L, XL), by which you choose the size for the number of people. We arrange installation and replacement of an old boiler including water and electrical connection.</p>",
      seoFooterHtml:
        '<h2>Storage, instantaneous or heat pump</h2><p>A <strong>storage heater</strong> (boiler) heats water in advance and keeps it in an insulated tank; 80 l serves 2 people, 120 l 3 – 4, 200 l 5 or more. Its advantage is low input power (2 kW) and heating on the night tariff. An <strong>instantaneous heater</strong> heats water the moment you draw it; small and without tank losses, but it needs high power (5.5 – 24 kW) and a three-phase supply for a shower. Suited to a garage or cottage sink. A <strong>hot-water heat pump</strong> takes heat from the air in the utility room and heats 200 – 300 l with a COP around 3 — the hot-water bill drops to a third and the room is dehumidified as a bonus.</p><h2>How to choose the volume</h2><p>Allow 40 – 50 l of hot water (60 °C) per person and day for showers, 80 – 100 l for baths. Choose the tank rather larger — heated water in a well-insulated tank loses only 0.5 – 1 kWh a day, while a shortage of hot water is solved by nothing. The load profile on the label (M ≈ 2 people, L ≈ 3 – 4, XL ≈ 5+) is the best guide.</p><h2>Running costs</h2><p>A family of four uses about 2,500 kWh a year for hot water. In an electric boiler that is roughly 500 € <!-- REVIEW: facts -->, in a hot-water heat pump 150 – 180 €. The price difference (boiler 300 – 500 € vs. heat pump 1,500 – 2,500 €) pays back in 4 – 6 years; faster with photovoltaics.</p><h2>Lifetime and maintenance</h2><p>An enamelled tank with a magnesium anode lasts 10 – 15 years if the anode is replaced every 2 – 3 years (more often with hard water). Stainless tanks need no anode. Check the safety valve once a year and descale the heating element with hard water.</p><h2>Legionella and temperature</h2><p>Keep the water at least at 55 – 60 °C or use the weekly thermal disinfection modern heaters offer; heat pumps run it with the electric backup element.</p>',
    },
    de: {
      introHtml:
        '<p>Warmwasser macht 15 – 25 % des Energieverbrauchs eines Haushalts aus, die Wahl des Erhitzers lohnt also Überlegung. In der Kategorie finden Sie elektrische Speicher mit 50 – 200 l, Durchlauferhitzer für eine Zapfstelle und Warmwasser-Wärmepumpen, die 60 – 70 % weniger Strom als ein klassischer Boiler brauchen.</p><p>Bei jedem Gerät nennen wir Volumen, Leistungsaufnahme, Energieklasse und Lastprofil (M, L, XL), nach dem Sie die Größe für die Personenzahl wählen. Montage und Austausch eines alten Boilers übernehmen wir inklusive Wasser- und Elektroanschluss.</p>',
      seoFooterHtml:
        '<h2>Speicher, Durchlauferhitzer oder Wärmepumpe</h2><p>Der <strong>Speicher</strong> (Boiler) erwärmt Wasser im Voraus und hält es im gedämmten Tank; 80 l reichen für 2 Personen, 120 l für 3 – 4, 200 l für 5 und mehr. Vorteil: geringe Leistungsaufnahme (2 kW) und Aufheizen im Nachttarif. Der <strong>Durchlauferhitzer</strong> erwärmt das Wasser im Moment der Entnahme; klein und ohne Speicherverluste, braucht aber hohe Leistung (5,5 – 24 kW) und für die Dusche Drehstrom. Passend fürs Waschbecken in Garage oder Ferienhaus. Die <strong>Warmwasser-Wärmepumpe</strong> entzieht der Luft im Technikraum Wärme und erwärmt 200 – 300 l mit COP um 3 — die Warmwasserkosten sinken auf ein Drittel, und der Raum wird zugleich entfeuchtet.</p><h2>Volumen wählen</h2><p>Rechnen Sie 40 – 50 l Warmwasser (60 °C) pro Person und Tag beim Duschen, 80 – 100 l beim Baden. Wählen Sie den Tank eher größer — erwärmtes Wasser im gut gedämmten Speicher verliert nur 0,5 – 1 kWh pro Tag, während Warmwassermangel durch nichts zu lösen ist. Das Lastprofil auf dem Etikett (M ≈ 2 Personen, L ≈ 3 – 4, XL ≈ 5+) ist die beste Orientierung.</p><h2>Betriebskosten</h2><p>Eine vierköpfige Familie braucht rund 2 500 kWh pro Jahr für Warmwasser. Im Elektroboiler sind das etwa 500 € <!-- REVIEW: facts -->, in der Warmwasser-Wärmepumpe 150 – 180 €. Der Preisunterschied (Boiler 300 – 500 € vs. Wärmepumpe 1 500 – 2 500 €) amortisiert sich in 4 – 6 Jahren; mit Photovoltaik schneller.</p><h2>Lebensdauer und Wartung</h2><p>Ein emaillierter Tank mit Magnesiumanode hält 10 – 15 Jahre, wenn die Anode alle 2 – 3 Jahre gewechselt wird (bei hartem Wasser öfter). Edelstahltanks brauchen keine Anode. Einmal jährlich das Sicherheitsventil prüfen und bei hartem Wasser den Heizstab entkalken.</p><h2>Legionellen und Temperatur</h2><p>Halten Sie das Wasser auf mindestens 55 – 60 °C oder nutzen Sie die wöchentliche thermische Desinfektion moderner Geräte; bei Wärmepumpen übernimmt sie der Heizstab.</p>',
    },
    faq: [
      {
        question: {
          sk: 'Aký objem bojlera pre 4-člennú rodinu?',
          en: 'What boiler volume for a family of four?',
          de: 'Welches Boilervolumen für eine vierköpfige Familie?',
          uk: 'Який об’єм бойлера потрібен родині з чотирьох осіб?',
        },
        answer: {
          sk: '120 – 150 l pri sprchovaní, 200 l ak sa často kúpete vo vani. Na štítku hľadajte záťažový profil L alebo XL.',
          en: '120 – 150 l with showers, 200 l if you often bathe. Look for load profile L or XL on the label.',
          de: '120 – 150 l beim Duschen, 200 l bei häufigem Baden. Auf dem Etikett Lastprofil L oder XL suchen.',
          uk: '120 – 150 л, якщо ви приймаєте душ, 200 л — якщо часто купаєтеся у ванні. На етикетці шукайте профіль навантаження L або XL.',
        },
      },
      {
        question: {
          sk: 'Oplatí sa tepelné čerpadlo na ohrev vody?',
          en: 'Is a hot-water heat pump worth it?',
          de: 'Lohnt sich eine Warmwasser-Wärmepumpe?',
          uk: 'Чи вигідний тепловий насос для гарячої води?',
        },
        answer: {
          sk: 'Pri 3 a viac osobách áno: ušetrí 300 – 350 € ročne oproti bojleru a vráti sa za 4 – 6 rokov. Potrebuje miestnosť aspoň 20 m³ alebo prívod vzduchu zvonku.',
          en: 'With 3 or more people yes: it saves 300 – 350 € a year against a boiler and pays back in 4 – 6 years. It needs a room of at least 20 m³ or an outdoor air duct.',
          de: 'Ab 3 Personen ja: Sie spart 300 – 350 € pro Jahr gegenüber dem Boiler und amortisiert sich in 4 – 6 Jahren. Sie braucht einen Raum von mindestens 20 m³ oder eine Außenluftführung.',
          uk: 'Для трьох і більше осіб — так: він заощаджує 300 – 350 € на рік порівняно з бойлером і окупається за 4 – 6 років. Йому потрібне приміщення щонайменше 20 м³ або повітропровід назовні.',
        },
      },
      {
        question: {
          sk: 'Ako často meniť anódu?',
          en: 'How often to replace the anode?',
          de: 'Wie oft die Anode wechseln?',
          uk: 'Як часто міняти анод?',
        },
        answer: {
          sk: 'Každé 2 – 3 roky, pri tvrdej vode ročne; kontrola stojí menej než nová nádrž. Nerezové ohrievače anódu nemajú.',
          en: 'Every 2 – 3 years, yearly with hard water; a check costs less than a new tank. Stainless heaters have no anode.',
          de: 'Alle 2 – 3 Jahre, bei hartem Wasser jährlich; die Prüfung kostet weniger als ein neuer Tank. Edelstahlgeräte haben keine Anode.',
          uk: 'Кожні 2 – 3 роки, за жорсткої води — щороку; перевірка коштує менше, ніж новий бак. У нержавіючих водонагрівачів анода немає.',
        },
      },
      {
        question: {
          sk: 'Stačí prietokový ohrievač na sprchu?',
          en: 'Is an instantaneous heater enough for a shower?',
          de: 'Reicht ein Durchlauferhitzer für die Dusche?',
          uk: 'Чи вистачить проточного водонагрівача для душу?',
        },
        answer: {
          sk: 'Áno, ale potrebuje 18 – 24 kW a trojfázovú prípojku. Pri jednofázovej prípojke zvoľte zásobník.',
          en: 'Yes, but it needs 18 – 24 kW and a three-phase supply. With single-phase choose a storage heater.',
          de: 'Ja, aber mit 18 – 24 kW und Drehstrom. Bei einphasigem Anschluss einen Speicher wählen.',
          uk: 'Так, але йому потрібні 18 – 24 кВт і трифазне підключення. За однофазного живлення обирайте накопичувальний бойлер.',
        },
      },
      {
        question: {
          sk: 'Vymeníte starý bojler?',
          en: 'Do you replace old boilers?',
          de: 'Tauschen Sie alte Boiler aus?',
          uk: 'Чи міняєте ви старі бойлери?',
        },
        answer: {
          sk: 'Áno — demontáž, likvidácia starého zariadenia, pripojenie na vodu a elektrinu a poistný ventil sú súčasťou montážnej služby.',
          en: 'Yes — removal and disposal of the old unit, water and electrical connection and safety valve are part of the installation service.',
          de: 'Ja — Demontage und Entsorgung des Altgeräts, Wasser- und Elektroanschluss sowie Sicherheitsventil gehören zur Montageleistung.',
          uk: 'Так — демонтаж і утилізація старого пристрою, під’єднання води й електрики та запобіжний клапан входять у послугу монтажу.',
        },
      },
    ],
  },

  prislusenstvo: {
    sk: {
      introHtml:
        '<p>Príslušenstvo rozhoduje o tom, ako bude klimatizácia alebo tepelné čerpadlo vyzerať, znieť a ako dlho vydrží: konzoly a podstavce pod vonkajšiu jednotku, potrubné sady, čerpadlá kondenzátu, žľaby na zakrytie rozvodov, Wi‑Fi moduly a náhradné filtre.</p><p>Všetko príslušenstvo v ponuke je kompatibilné so zariadeniami, ktoré predávame — pri každej položke uvádzame, ku ktorým modelom sa hodí. Pri montáži od nás je základné príslušenstvo (konzola, 3 m potrubia, odvod kondenzátu) už v cene; tu nakúpite doplnky, náhradné diely a spotrebný materiál na roky prevádzky.</p>',
      seoFooterHtml:
        '<h2>Čo patrí k správnej montáži</h2><p><strong>Konzola alebo podstavec</strong> nesie vonkajšiu jednotku (30 – 60 kg pri klimatizácii, 60 – 150 kg pri tepelnom čerpadle); antivibračné podložky tlmia prenos hluku do steny — na bytových domoch ich považujeme za povinné. <strong>Potrubná sada</strong> obsahuje dve medené rúrky v izolácii, komunikačný kábel a odvod kondenzátu; kvalitná izolácia zabráni roseniu a stratám. <strong>Krycí žľab</strong> (PVC alebo hliník) skryje rozvody na fasáde aj v interiéri.</p><h2>Čerpadlo kondenzátu</h2><p>Ak nemožno viesť odvod kondenzátu samospádom (jednotka pod úrovňou odpadu, dlhá trasa), čerpadlo ho vytlačí až do 10 m výšky. Vyberte tichý typ (pod 25 dB(A)) do spálne a s bezpečnostným plavákom, ktorý pri poruche vypne chladenie.</p><h2>Wi‑Fi a ovládanie</h2><p>Staršie jednotky doplníte Wi‑Fi modulom výrobcu — získate ovládanie z aplikácie, týždenný program a sledovanie spotreby. Univerzálne IR ovládače sú lacnejšie, no bez spätnej väzby o stave zariadenia.</p><h2>Filtre a údržba</h2><p>Náhradné prachové a enzýmové filtre, čistiace peny na výparník a dezinfekčné prípravky pre svojpomocnú údržbu medzi servisnými prehliadkami. Ako často čistiť, sa dočítate v návode <a href="/poradna/ako-casto-cistit-klimatizaciu">Ako často čistiť klimatizáciu</a>.</p><h2>Príslušenstvo k tepelným čerpadlám</h2><p>Akumulačné nádoby, hydraulické moduly, izbové termostaty a snímače vonkajšej teploty, ochrana potrubia proti zamrznutiu pri monoblokoch. Pri výbere vám poradíme podľa konkrétnej inštalácie.</p>',
    },
    en: {
      introHtml:
        '<p>Accessories decide how an air conditioner or heat pump looks, sounds and how long it lasts: brackets and stands for the outdoor unit, pipe kits, condensate pumps, trunking to hide the lines, Wi‑Fi modules and spare filters.</p><p>All accessories in the range are compatible with the units we sell — each item states which models it fits. With our installation the basic accessories (bracket, 3 m of piping, condensate drain) are included; here you buy add-ons, spare parts and consumables for years of operation.</p>',
      seoFooterHtml:
        '<h2>What belongs to a proper installation</h2><p>A <strong>bracket or stand</strong> carries the outdoor unit (30 – 60 kg for an air conditioner, 60 – 150 kg for a heat pump); anti-vibration pads dampen noise transfer into the wall — on apartment buildings we consider them mandatory. A <strong>pipe kit</strong> contains two insulated copper pipes, the communication cable and condensate drain; good insulation prevents condensation and losses. <strong>Trunking</strong> (PVC or aluminium) hides the lines on the facade and indoors.</p><h2>Condensate pump</h2><p>If the condensate cannot drain by gravity (unit below the drain, long route), a pump lifts it up to 10 m. Choose a quiet type (below 25 dB(A)) for bedrooms with a safety float that stops cooling on failure.</p><h2>Wi‑Fi and control</h2><p>Older units can take the manufacturer\'s Wi‑Fi module — app control, weekly programme and consumption tracking. Universal IR remotes are cheaper but give no feedback on unit status.</p><h2>Filters and maintenance</h2><p>Spare dust and enzyme filters, evaporator cleaning foam and disinfectants for DIY maintenance between service visits. How often to clean is explained in <a href="/en/guides/how-often-to-clean-an-air-conditioner">How often to clean an air conditioner</a>.</p><h2>Heat pump accessories</h2><p>Buffer tanks, hydraulic modules, room thermostats and outdoor sensors, freeze protection for monobloc piping. We advise according to your specific installation.</p>',
    },
    de: {
      introHtml:
        '<p>Zubehör entscheidet, wie eine Klimaanlage oder Wärmepumpe aussieht, klingt und wie lange sie hält: Konsolen und Ständer für das Außengerät, Leitungssets, Kondensatpumpen, Kanäle zum Verdecken der Leitungen, WLAN-Module und Ersatzfilter.</p><p>Alles Zubehör im Sortiment ist mit den von uns verkauften Geräten kompatibel — bei jedem Artikel steht, zu welchen Modellen er passt. Bei Montage durch uns ist das Basiszubehör (Konsole, 3 m Leitung, Kondensatablauf) bereits enthalten; hier kaufen Sie Ergänzungen, Ersatzteile und Verbrauchsmaterial für Jahre des Betriebs.</p>',
      seoFooterHtml:
        '<h2>Was zur richtigen Montage gehört</h2><p>Die <strong>Konsole oder der Ständer</strong> trägt das Außengerät (30 – 60 kg bei Klimaanlagen, 60 – 150 kg bei Wärmepumpen); Schwingungsdämpfer verhindern Schallübertragung in die Wand — an Mehrfamilienhäusern halten wir sie für Pflicht. Das <strong>Leitungsset</strong> enthält zwei isolierte Kupferrohre, das Kommunikationskabel und den Kondensatablauf; gute Isolierung verhindert Schwitzwasser und Verluste. Der <strong>Kabelkanal</strong> (PVC oder Aluminium) verdeckt die Leitungen an Fassade und im Innenraum.</p><h2>Kondensatpumpe</h2><p>Kann das Kondensat nicht mit Gefälle ablaufen (Gerät unter dem Abfluss, lange Strecke), fördert eine Pumpe es bis 10 m hoch. Fürs Schlafzimmer einen leisen Typ (unter 25 dB(A)) mit Sicherheitsschwimmer wählen, der bei Störung die Kühlung stoppt.</p><h2>WLAN und Steuerung</h2><p>Ältere Geräte ergänzen Sie mit dem WLAN-Modul des Herstellers — App-Steuerung, Wochenprogramm und Verbrauchsanzeige. Universal-IR-Fernbedienungen sind günstiger, geben aber keine Rückmeldung zum Gerätezustand.</p><h2>Filter und Wartung</h2><p>Ersatz-Staub- und Enzymfilter, Reinigungsschaum für den Verdampfer und Desinfektionsmittel für die Eigenwartung zwischen den Serviceterminen. Wie oft reinigen, steht im Ratgeber <a href="/de/ratgeber/wie-oft-klimaanlage-reinigen">Wie oft die Klimaanlage reinigen</a>.</p><h2>Zubehör für Wärmepumpen</h2><p>Pufferspeicher, Hydraulikmodule, Raumthermostate und Außenfühler, Frostschutz für Monoblock-Leitungen. Wir beraten passend zur konkreten Installation.</p>',
    },
    faq: [
      {
        question: {
          sk: 'Je konzola v cene montáže?',
          en: 'Is the bracket included in the installation?',
          de: 'Ist die Konsole im Montagepreis enthalten?',
          uk: 'Чи входить кронштейн у монтаж?',
        },
        answer: {
          sk: 'Áno, základná montáž zahŕňa štandardnú konzolu s antivibračnými podložkami, 3 m potrubia a odvod kondenzátu. Podstavec na zem alebo strešná konštrukcia sa účtujú osobitne.',
          en: 'Yes, basic installation includes a standard bracket with anti-vibration pads, 3 m of piping and the condensate drain. A ground stand or roof frame is charged separately.',
          de: 'Ja, die Basismontage umfasst eine Standardkonsole mit Schwingungsdämpfern, 3 m Leitung und den Kondensatablauf. Bodenständer oder Dachgestell werden gesondert berechnet.',
          uk: 'Так, базовий монтаж включає стандартний кронштейн з антивібраційними підкладками, 3 м трубопроводу та відведення конденсату. Наземна стійка чи дахова рама оплачуються окремо.',
        },
      },
      {
        question: {
          sk: 'Kedy potrebujem čerpadlo kondenzátu?',
          en: 'When do I need a condensate pump?',
          de: 'Wann brauche ich eine Kondensatpumpe?',
          uk: 'Коли потрібна помпа конденсату?',
        },
        answer: {
          sk: 'Keď kondenzát nemôže odtekať samospádom von alebo do odpadu — typicky pri jednotke na vnútornej stene alebo v suteréne.',
          en: 'When condensate cannot drain by gravity outside or into a waste pipe — typically with a unit on an internal wall or in a basement.',
          de: 'Wenn das Kondensat nicht mit Gefälle nach draußen oder in den Abfluss laufen kann — typisch bei Geräten an Innenwänden oder im Keller.',
          uk: 'Коли конденсат не може стікати самопливом назовні або в каналізацію — зазвичай за блоку на внутрішній стіні чи в підвалі.',
        },
      },
      {
        question: {
          sk: 'Hodí sa Wi‑Fi modul k mojej staršej jednotke?',
          en: 'Does a Wi‑Fi module fit my older unit?',
          de: 'Passt ein WLAN-Modul zu meinem älteren Gerät?',
          uk: 'Чи підійде модуль Wi‑Fi до мого старішого блоку?',
        },
        answer: {
          sk: 'Pri Daikin a Mitsubishi Electric spravidla áno pre modely od roku 2015; pri každom module uvádzame kompatibilné rady. Napíšte nám typové označenie a overíme to.',
          en: 'For Daikin and Mitsubishi Electric usually yes for models from 2015; each module lists compatible ranges. Send us the model code and we check.',
          de: 'Bei Daikin und Mitsubishi Electric meist ja für Modelle ab 2015; bei jedem Modul stehen die kompatiblen Baureihen. Schicken Sie uns die Typenbezeichnung, wir prüfen es.',
          uk: 'Для Daikin і Mitsubishi Electric зазвичай так — для моделей від 2015 року; у кожного модуля вказано сумісні серії. Надішліть нам код моделі, і ми перевіримо.',
        },
      },
      {
        question: {
          sk: 'Ako dlhé potrubie môžem objednať?',
          en: 'How long a pipe kit can I order?',
          de: 'Wie lange Leitungen kann ich bestellen?',
          uk: 'Якої довжини комплект трубопроводу можна замовити?',
        },
        answer: {
          sk: 'Sady 3, 5, 7, 10 a 15 m; dlhšie trasy riešime metrážou pri montáži. Nad 15 m je potrebné doplniť chladivo.',
          en: 'Kits of 3, 5, 7, 10 and 15 m; longer routes are cut to length at installation. Above 15 m refrigerant must be topped up.',
          de: 'Sets mit 3, 5, 7, 10 und 15 m; längere Strecken schneiden wir bei der Montage. Über 15 m muss Kältemittel nachgefüllt werden.',
          uk: 'Комплекти на 3, 5, 7, 10 і 15 м; довші траси нарізаємо за розміром під час монтажу. Понад 15 м потрібне дозаправлення холодоагентом.',
        },
      },
      {
        question: {
          sk: 'Vraciate príslušenstvo do 14 dní?',
          en: 'Can accessories be returned within 14 days?',
          de: 'Kann Zubehör innerhalb von 14 Tagen zurückgegeben werden?',
          uk: 'Чи можна повернути аксесуари протягом 14 днів?',
        },
        answer: {
          sk: 'Áno, nepoužité príslušenstvo v pôvodnom obale. Výnimkou sú potrubné sady rezané na mieru a otvorené hygienické filtre.',
          en: 'Yes, unused accessories in original packaging. Exceptions are cut-to-length pipe kits and opened hygienic filters.',
          de: 'Ja, unbenutztes Zubehör in Originalverpackung. Ausgenommen sind zugeschnittene Leitungssets und geöffnete Hygienefilter.',
          uk: 'Так, невикористані аксесуари в оригінальній упаковці. Винятки — комплекти труб, нарізані за розміром, і розпаковані гігієнічні фільтри.',
        },
      },
    ],
  },

  sluzby: {
    sk: {
      introHtml:
        '<p>Montáž, uvedenie do prevádzky, servis a odborné poradenstvo — všetko od jednej firmy s certifikátom na F-plyny. V tejto kategórii si objednáte základnú montáž split klimatizácie, montáž tepelného čerpadla, ročnú servisnú prehliadku, chemické čistenie alebo obhliadku s návrhom riešenia.</p><p>Ceny sú pevné a viditeľné vopred; položky nad rámec základu (ďalšie metre potrubia, práca vo výške, čerpadlo kondenzátu) sa počítajú v konfigurátore na karte produktu. Termín potvrdíme telefonicky do 3 pracovných dní od objednávky, servisný výjazd zabezpečujeme v celej servisnej zóne.</p>',
      seoFooterHtml:
        '<h2>Základná montáž split klimatizácie</h2><p>Zahŕňa konzolu s antivibračnými podložkami, do 3 m potrubia v izolácii, komunikačný kábel, odvod kondenzátu samospádom, prieraz do 40 cm muriva, vákuovanie okruhu, tlakovú skúšku, uvedenie do prevádzky a zaškolenie. Trvá 3 – 5 hodín pre jednu jednotku; multi-split podľa počtu jednotiek. Každý ďalší meter potrubia, práca z rebríka nad 3. poschodím alebo z plošiny a čerpadlo kondenzátu sú v cenníku uvedené osobitne — v konfigurátore ich pridáte kliknutím.</p><h2>Montáž tepelného čerpadla</h2><p>Obhliadka a návrh výkonu zdarma; montáž zahŕňa osadenie vonkajšej jednotky, hydraulické pripojenie na existujúci alebo nový systém, akumulačnú nádobu podľa návrhu, elektrické pripojenie a uvedenie do prevádzky s nastavením ekvitermnej regulácie. Pripravíme aj podklady k dotácii Zelená domácnostiam.</p><h2>Servisná prehliadka</h2><p>Ročný servis klimatizácie: čistenie filtrov a výparníka, dezinfekcia vane kondenzátu, kontrola tlaku chladiva a tesnosti spojov, meranie prúdu kompresora, kontrola odvodu kondenzátu a elektrických spojov. Pri tepelnom čerpadle navyše filter, tlak v systéme a nastavenie krivky. Servis je podmienkou predĺženej záruky výrobcu — protokol dostanete e-mailom.</p><h2>Chemické čistenie</h2><p>Hĺbkové čistenie výparníka a ventilátora vnútornej jednotky špeciálnou penou a parou, odstránenie biofilmu a zápachu; odporúčame každé 2 – 3 roky alebo pri zápachu po zapnutí.</p><h2>Servisná zóna a termíny</h2><p>Montáže a servis vykonávame v regióne uvedenom na stránke <a href="/montaz">Montáž</a>; mimo neho po dohode s príplatkom za dopravu. Havarijný servis pre zariadenia kúpené u nás do 48 hodín.</p><h2>Čo si pripraviť pred montážou</h2><ul><li>súhlas správcu alebo vlastníka s umiestnením vonkajšej jednotky,</li><li>voľný prístup k miestu montáže a zásuvku 230 V v dosahu,</li><li>predstavu o umiestnení vnútornej jednotky (nie priamo nad posteľou, min. 15 cm od stropu).</li></ul>',
    },
    en: {
      introHtml:
        '<p>Installation, commissioning, service and expert advice — all from one F-gas-certified company. In this category you order basic split installation, heat pump installation, an annual service visit, chemical cleaning or a site visit with a proposal.</p><p>Prices are fixed and visible upfront; items beyond the basic scope (extra pipe metres, work at height, condensate pump) are calculated in the configurator on the product page. We confirm the date by phone within 3 business days of the order; service visits cover the whole service area.</p>',
      seoFooterHtml:
        '<h2>Basic split air-conditioner installation</h2><p>Includes bracket with anti-vibration pads, up to 3 m of insulated piping, communication cable, gravity condensate drain, one core hole up to 40 cm of masonry, circuit vacuuming, pressure test, commissioning and instruction. Takes 3 – 5 hours per unit; multi-split by number of units. Each extra metre of piping, ladder work above the 3rd floor or a lift, and a condensate pump are listed separately — add them in the configurator with a click.</p><h2>Heat pump installation</h2><p>Site visit and sizing free; installation covers placing the outdoor unit, hydraulic connection to the existing or new system, buffer tank per design, electrical connection and commissioning with weather-compensated control setup. We also prepare the Zelená domácnostiam subsidy paperwork.</p><h2>Service visit</h2><p>Annual air-conditioner service: filter and evaporator cleaning, condensate tray disinfection, refrigerant pressure and leak check, compressor current measurement, condensate drain and electrical checks. For heat pumps additionally filter, system pressure and curve setting. Service is a condition of the extended manufacturer guarantee — you receive the report by e-mail.</p><h2>Chemical cleaning</h2><p>Deep cleaning of the indoor unit\'s evaporator and fan with special foam and steam, removing biofilm and odour; recommended every 2 – 3 years or when the unit smells on start-up.</p><h2>Service area and dates</h2><p>We install and service in the region shown on the <a href="/en/installation">Installation</a> page; outside it by agreement with a travel surcharge. Emergency service for units bought from us within 48 hours.</p><h2>What to prepare before installation</h2><ul><li>consent of the manager or owner to the outdoor unit location,</li><li>free access to the installation site and a 230 V socket within reach,</li><li>an idea where the indoor unit goes (not directly above the bed, min. 15 cm from the ceiling).</li></ul>',
    },
    de: {
      introHtml:
        '<p>Montage, Inbetriebnahme, Service und fachliche Beratung — alles aus einer Hand von einem F-Gas-zertifizierten Betrieb. In dieser Kategorie bestellen Sie die Basismontage einer Split-Klimaanlage, die Montage einer Wärmepumpe, den Jahresservice, die chemische Reinigung oder einen Ortstermin mit Lösungsvorschlag.</p><p>Die Preise sind fest und vorab sichtbar; Positionen über den Basisumfang hinaus (weitere Leitungsmeter, Arbeiten in der Höhe, Kondensatpumpe) berechnet der Konfigurator auf der Produktseite. Den Termin bestätigen wir telefonisch innerhalb von 3 Werktagen nach Bestellung; Serviceeinsätze decken das gesamte Servicegebiet ab.</p>',
      seoFooterHtml:
        '<h2>Basismontage Split-Klimaanlage</h2><p>Enthält Konsole mit Schwingungsdämpfern, bis 3 m isolierte Leitung, Kommunikationskabel, Kondensatablauf mit Gefälle, eine Kernbohrung bis 40 cm Mauerwerk, Evakuieren des Kreislaufs, Druckprüfung, Inbetriebnahme und Einweisung. Dauer 3 – 5 Stunden pro Gerät; Multi-Split nach Anzahl der Geräte. Jeder weitere Leitungsmeter, Arbeiten von der Leiter über dem 3. Stock oder von der Bühne und die Kondensatpumpe stehen separat in der Preisliste — im Konfigurator per Klick hinzufügen.</p><h2>Montage der Wärmepumpe</h2><p>Ortstermin und Auslegung kostenlos; die Montage umfasst Aufstellung des Außengeräts, hydraulischen Anschluss an das bestehende oder neue System, Pufferspeicher nach Planung, Elektroanschluss und Inbetriebnahme mit Einstellung der witterungsgeführten Regelung. Wir bereiten auch die Unterlagen für die Förderung Zelená domácnostiam vor.</p><h2>Servicetermin</h2><p>Jahresservice Klimaanlage: Reinigung von Filter und Verdampfer, Desinfektion der Kondensatwanne, Prüfung von Kältemitteldruck und Dichtheit, Messung des Verdichterstroms, Kontrolle von Kondensatablauf und Elektrik. Bei Wärmepumpen zusätzlich Filter, Systemdruck und Heizkurve. Der Service ist Bedingung der verlängerten Herstellergarantie — das Protokoll erhalten Sie per E-Mail.</p><h2>Chemische Reinigung</h2><p>Tiefenreinigung von Verdampfer und Lüfter des Innengeräts mit Spezialschaum und Dampf, Entfernung von Biofilm und Geruch; empfohlen alle 2 – 3 Jahre oder bei Geruch beim Einschalten.</p><h2>Servicegebiet und Termine</h2><p>Montage und Service führen wir in der auf der Seite <a href="/de/montage">Montage</a> genannten Region aus; außerhalb nach Absprache mit Anfahrtszuschlag. Notdienst für bei uns gekaufte Geräte innerhalb von 48 Stunden.</p><h2>Was vor der Montage vorzubereiten ist</h2><ul><li>Zustimmung von Verwaltung oder Eigentümer zum Standort des Außengeräts,</li><li>freier Zugang zum Montageort und eine 230-V-Steckdose in Reichweite,</li><li>Vorstellung zur Platzierung des Innengeräts (nicht direkt über dem Bett, mind. 15 cm zur Decke).</li></ul>',
    },
    faq: [
      {
        question: {
          sk: 'Koľko stojí montáž klimatizácie?',
          en: 'How much does air-conditioner installation cost?',
          de: 'Was kostet die Montage einer Klimaanlage?',
          uk: 'Скільки коштує монтаж кондиціонера?',
        },
        answer: {
          sk: 'Základná montáž jednej nástennej jednotky stojí 320 € + materiál (95 €); s dlhším potrubím alebo prácou vo výške 450 – 600 €. Presnú cenu vidíte v konfigurátore pred objednaním.',
          en: 'Basic installation of one wall unit costs 320 € + materials (95 €); with longer piping or work at height 450 – 600 €. The exact price is shown in the configurator before ordering.',
          de: 'Die Basismontage eines Wandgeräts kostet 320 € + Material (95 €); mit längerer Leitung oder Arbeiten in der Höhe 450 – 600 €. Den genauen Preis zeigt der Konfigurator vor der Bestellung.',
          uk: 'Базовий монтаж одного настінного блоку коштує 320 € + матеріал (95 €); за довшої траси або роботи на висоті — 450 – 600 €. Точну ціну показує конфігуратор ще до замовлення.',
        },
      },
      {
        question: {
          sk: 'Ako rýchlo prídete?',
          en: 'How soon can you come?',
          de: 'Wie schnell kommen Sie?',
          uk: 'Як швидко ви можете приїхати?',
        },
        answer: {
          sk: 'Termín montáže dohodneme do 3 pracovných dní od zaplatenia; v sezóne (jún – august) je čakacia lehota 1 – 3 týždne, mimo sezóny do týždňa.',
          en: 'We agree the installation date within 3 business days of payment; in season (June – August) the wait is 1 – 3 weeks, off season within a week.',
          de: 'Den Montagetermin vereinbaren wir innerhalb von 3 Werktagen nach Zahlung; in der Saison (Juni – August) beträgt die Wartezeit 1 – 3 Wochen, außerhalb bis zu einer Woche.',
          uk: 'Термін монтажу узгоджуємо протягом 3 робочих днів після оплати; у сезон (червень – серпень) очікування становить 1 – 3 тижні, поза сезоном — до тижня.',
        },
      },
      {
        question: {
          sk: 'Namontujete klimatizáciu kúpenú inde?',
          en: 'Do you install a unit bought elsewhere?',
          de: 'Montieren Sie ein anderswo gekauftes Gerät?',
          uk: 'Чи встановлюєте ви пристрій, куплений в іншому місці?',
        },
        answer: {
          sk: 'Áno, za rovnakú cenu montáže; záruku na zariadenie však rieši predajca. Pred termínom overíme kompletnosť dodávky.',
          en: 'Yes, at the same installation price; the equipment warranty is however handled by the seller. We check the delivery is complete before the date.',
          de: 'Ja, zum gleichen Montagepreis; die Gerätegarantie läuft aber über den Verkäufer. Vor dem Termin prüfen wir die Vollständigkeit der Lieferung.',
          uk: 'Так, за тією самою ціною монтажу; гарантію на обладнання при цьому забезпечує продавець. Перед виїздом ми перевіряємо комплектність поставки.',
        },
      },
      {
        question: {
          sk: 'Máte certifikát na F-plyny?',
          en: 'Are you F-gas certified?',
          de: 'Haben Sie das F-Gas-Zertifikat?',
          uk: 'Чи маєте ви сертифікат на F-гази?',
        },
        answer: {
          sk: 'Áno, všetci naši technici majú certifikát podľa nariadenia (EÚ) 2024/573 a firma je registrovaná v zozname certifikovaných organizácií.',
          en: 'Yes, all our technicians hold the certificate under Regulation (EU) 2024/573 and the company is on the register of certified organisations.',
          de: 'Ja, alle unsere Techniker haben das Zertifikat nach Verordnung (EU) 2024/573, und der Betrieb ist im Register zertifizierter Unternehmen eingetragen.',
          uk: 'Так, усі наші техніки мають сертифікат за регламентом (ЄС) 2024/573, а компанію внесено до реєстру сертифікованих організацій.',
        },
      },
      {
        question: {
          sk: 'Čo ak sa pri montáži objaví problém (napr. železobetón)?',
          en: 'What if a problem appears during installation (e.g. reinforced concrete)?',
          de: 'Was, wenn bei der Montage ein Problem auftaucht (z. B. Stahlbeton)?',
          uk: 'Що робити, якщо під час монтажу виникне проблема (наприклад, залізобетон)?',
        },
        answer: {
          sk: 'Technik vás informuje o cene nadpráce podľa cenníka a pokračuje až po vašom súhlase. Bez súhlasu nič navyše neúčtujeme.',
          en: 'The technician informs you of the extra cost per the price list and continues only after your approval. Nothing extra is charged without consent.',
          de: 'Der Techniker nennt Ihnen die Mehrkosten laut Preisliste und macht erst nach Ihrer Zustimmung weiter. Ohne Zustimmung wird nichts zusätzlich berechnet.',
          uk: 'Технік повідомить вам про додаткову вартість за прайсом і продовжить роботу лише після вашого погодження. Без згоди нічого додатково не нараховується.',
        },
      },
    ],
  },
};
