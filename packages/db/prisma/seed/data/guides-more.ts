import type { SeedGuideSource } from './guides.js';

/**
 * Guides 4–8 (content phase). Commercial-intent titles from the brief; SK is the primary copy,
 * EN/DE are translations (REVIEW: native check). Figures about subsidies and prices are dated
 * mid-2026 and marked REVIEW: facts — verify before publishing.
 */
export const guidesMore: SeedGuideSource[] = [
  {
    key: 'guide-heat-pump-vs-gas',
    relatedCategoryKey: 'tepelne-cerpadla',
    publishedAt: new Date('2026-06-16T08:00:00Z'),
    translations: {
      sk: {
        title: 'Tepelné čerpadlo vs. plynový kotol: čo sa oplatí v roku 2026',
        slug: 'tepelne-cerpadlo-vs-plynovy-kotol',
        excerpt:
          'Porovnanie obstarávacej ceny, prevádzkových nákladov, dotácií a životnosti pre bežný rodinný dom na Slovensku.',
        metaTitle: 'Tepelné čerpadlo vs. plynový kotol — porovnanie nákladov 2026',
        metaDescription:
          'Koľko stojí kúrenie tepelným čerpadlom a plynom v rodinnom dome? Obstarávacia cena, ročné náklady, dotácie, životnosť a kedy sa ktoré riešenie oplatí.',
        bodyHtml:
          '<p>Otázka „plyn alebo tepelné čerpadlo“ sa už neriešila len cenou kotla. Do rozhodovania vstúpili ceny energií, dotácie a smerovanie EÚ k útlmu fosílnych palív v budovách. Nižšie porovnávame obe riešenia na príklade rodinného domu s tepelnou stratou okolo 8 kW a spotrebou tepla 15 000 kWh ročne (bežná novostavba alebo zateplený starší dom).</p><h2>Obstarávacia cena</h2><p>Kondenzačný plynový kotol s montážou a revíziou vyjde spravidla na 2 500 – 4 000 €; ak dom nemá plynovú prípojku, pripočítajte prípojku a projekt (často 1 500 – 3 000 €). Tepelné čerpadlo vzduch–voda s výkonom 8 kW vrátane hydraulického modulu, akumulačnej nádoby, montáže a uvedenia do prevádzky stojí 9 000 – 14 000 €. Rozdiel teda býva 6 000 – 10 000 € v neprospech čerpadla — pred dotáciou.</p><h2>Prevádzkové náklady</h2><p>Rozhoduje účinnosť. Plynový kondenzačný kotol premení 1 kWh plynu približne na 0,95 kWh tepla. Tepelné čerpadlo so sezónnym výkonovým číslom SCOP 3,5 – 4,2 vyrobí z 1 kWh elektriny 3,5 – 4,2 kWh tepla. Pri cene plynu okolo 0,09 €/kWh a elektriny v tarife pre tepelné čerpadlá okolo 0,20 €/kWh <!-- REVIEW: facts --> vychádza ročné kúrenie a ohrev vody:</p><ul><li>plynový kotol: 15 000 / 0,95 × 0,09 ≈ <strong>1 420 €</strong>,</li><li>tepelné čerpadlo (SCOP 3,8): 15 000 / 3,8 × 0,20 ≈ <strong>790 €</strong>.</li></ul><p>Úspora 500 – 700 € ročne je pri súčasných cenách realistická; pri lacnejšej elektrine z fotovoltiky rastie. Naopak, ak sa dom nezatepľuje a vyžaduje vysokú teplotu vykurovacej vody (staré radiátory, 65 °C), SCOP klesne pod 3 a rozdiel sa zmenšuje.</p><h2>Dotácie a poplatky</h2><p>Na tepelné čerpadlo možno na Slovensku čerpať poukážku z programu Zelená domácnostiam a v kombinácii s obnovou domu aj príspevok z programu Obnov dom; na plynový kotol žiadna podpora nie je. Reálna cena čerpadla po dotácii sa tak často dostane na 6 000 – 9 000 €. Podrobnosti sú v návode <a href="/poradna/dotacie-na-tepelne-cerpadla-2026">Dotácie na tepelné čerpadlá 2026</a>.</p><h2>Životnosť, servis, riziká</h2><p>Kotol aj čerpadlo vydržia pri pravidelnom servise 15 – 20 rokov. Kotol vyžaduje ročnú revíziu a komín; čerpadlo ročnú kontrolu a — pri náplni nad 5 t CO₂-ekvivalentu — kontrolu tesnosti podľa nariadenia o F-plynoch. Vonkajšia jednotka potrebuje miesto s odstupom od okien susedov (hluk 45 – 55 dB(A) v 1 m).</p><h2>Kedy zostať pri plyne</h2><ul><li>Dom má nový kotol a plánujete zateplenie až o niekoľko rokov.</li><li>Nemáte kde umiestniť vonkajšiu jednotku alebo dostatočný istič (jednofázová prípojka 25 A pri väčších výkonoch nestačí).</li><li>Rozpočet neumožňuje počiatočnú investíciu ani so zálohou na dotáciu.</li></ul><h2>Kedy prejsť na tepelné čerpadlo</h2><ul><li>Staviate alebo rekonštruujete s podlahovým kúrením (35 – 40 °C).</li><li>Máte alebo plánujete fotovoltiku.</li><li>Chcete jedno zariadenie na kúrenie, chladenie aj ohrev vody.</li></ul><p>Návratnosť rozdielu v cene po dotácii vychádza pri uvedených číslach na 6 – 10 rokov. Ak si nie ste istí tepelnou stratou domu, <a href="/kontakt">objednajte obhliadku</a> — návrh výkonu robíme zdarma.</p>',
      },
      en: {
        title: 'Heat pump vs. gas boiler: what pays off in 2026',
        slug: 'heat-pump-vs-gas-boiler',
        excerpt:
          'Purchase price, running costs, subsidies and lifetime compared for a typical family house in Slovakia.',
        metaTitle: 'Heat pump vs. gas boiler — cost comparison 2026',
        metaDescription:
          'What does heating a family house with a heat pump or gas cost? Purchase price, annual costs, subsidies, lifetime and when each solution makes sense.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>"Gas or heat pump" is no longer decided by the boiler price alone. Energy prices, subsidies and the EU phase-out of fossil fuels in buildings all weigh in. Below we compare both options for a family house with a heat loss of about 8 kW and 15,000 kWh of heat per year (a typical new build or insulated older house).</p><h2>Purchase price</h2><p>A condensing gas boiler with installation and inspection usually costs 2,500 – 4,000 €; without a gas connection add the connection and design (often 1,500 – 3,000 €). An 8 kW air-to-water heat pump including hydraulic module, buffer tank, installation and commissioning costs 9,000 – 14,000 €. The gap is therefore 6,000 – 10,000 € against the heat pump — before subsidies.</p><h2>Running costs</h2><p>Efficiency decides. A condensing boiler turns 1 kWh of gas into about 0.95 kWh of heat. A heat pump with a seasonal SCOP of 3.5 – 4.2 makes 3.5 – 4.2 kWh of heat from 1 kWh of electricity. At roughly 0.09 €/kWh for gas and 0.20 €/kWh for electricity on a heat-pump tariff <!-- REVIEW: facts --> annual heating and hot water come to:</p><ul><li>gas boiler: 15,000 / 0.95 × 0.09 ≈ <strong>1,420 €</strong>,</li><li>heat pump (SCOP 3.8): 15,000 / 3.8 × 0.20 ≈ <strong>790 €</strong>.</li></ul><p>A saving of 500 – 700 € a year is realistic at current prices and grows with cheaper solar electricity. Conversely, an uninsulated house needing 65 °C radiator water pushes SCOP below 3 and shrinks the difference.</p><h2>Subsidies and fees</h2><p>In Slovakia a heat pump qualifies for a Zelená domácnostiam voucher and, combined with a renovation, for the Obnov dom grant; a gas boiler gets nothing. The real post-subsidy price of a heat pump therefore often lands at 6,000 – 9,000 €. Details in <a href="/en/guides/heat-pump-subsidies-2026">Heat pump subsidies 2026</a>.</p><h2>Lifetime, service, risks</h2><p>Both last 15 – 20 years with regular service. A boiler needs an annual inspection and a chimney; a heat pump an annual check and — above 5 t CO₂ equivalent of refrigerant — leak checks under the F-gas regulation. The outdoor unit needs a spot away from neighbours\' windows (45 – 55 dB(A) at 1 m).</p><h2>When to stay with gas</h2><ul><li>The boiler is new and insulation is years away.</li><li>There is no place for an outdoor unit or the electrical connection is too small.</li><li>The budget cannot carry the upfront cost even with the subsidy advance.</li></ul><h2>When to switch to a heat pump</h2><ul><li>You are building or renovating with underfloor heating (35 – 40 °C).</li><li>You have or plan photovoltaics.</li><li>You want one system for heating, cooling and hot water.</li></ul><p>With these figures the payback of the post-subsidy price gap is 6 – 10 years. Unsure about your heat loss? <a href="/en/contact">Book a site visit</a> — sizing is free.</p>',
      },
      de: {
        title: 'Wärmepumpe oder Gaskessel: Was lohnt sich 2026',
        slug: 'waermepumpe-oder-gaskessel',
        excerpt:
          'Anschaffungspreis, Betriebskosten, Förderung und Lebensdauer im Vergleich für ein typisches Einfamilienhaus in der Slowakei.',
        metaTitle: 'Wärmepumpe vs. Gaskessel — Kostenvergleich 2026',
        metaDescription:
          'Was kostet das Heizen eines Einfamilienhauses mit Wärmepumpe oder Gas? Anschaffung, Jahreskosten, Förderung, Lebensdauer und wann sich welche Lösung lohnt.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>„Gas oder Wärmepumpe“ entscheidet sich längst nicht mehr nur am Kesselpreis. Energiepreise, Förderungen und der EU-Ausstieg aus fossilen Brennstoffen in Gebäuden spielen mit. Unten vergleichen wir beide Lösungen für ein Einfamilienhaus mit etwa 8 kW Heizlast und 15 000 kWh Wärmebedarf pro Jahr (typischer Neubau oder gedämmter Altbau).</p><h2>Anschaffungspreis</h2><p>Ein Gas-Brennwertkessel mit Montage und Abnahme kostet meist 2 500 – 4 000 €; ohne Gasanschluss kommen Anschluss und Planung hinzu (oft 1 500 – 3 000 €). Eine Luft-Wasser-Wärmepumpe mit 8 kW inklusive Hydraulikmodul, Pufferspeicher, Montage und Inbetriebnahme kostet 9 000 – 14 000 €. Die Differenz beträgt also 6 000 – 10 000 € zulasten der Wärmepumpe — vor Förderung.</p><h2>Betriebskosten</h2><p>Die Effizienz entscheidet. Ein Brennwertkessel macht aus 1 kWh Gas rund 0,95 kWh Wärme. Eine Wärmepumpe mit einer Jahresarbeitszahl (SCOP) von 3,5 – 4,2 erzeugt aus 1 kWh Strom 3,5 – 4,2 kWh Wärme. Bei rund 0,09 €/kWh für Gas und 0,20 €/kWh Strom im Wärmepumpentarif <!-- REVIEW: facts --> ergeben sich für Heizung und Warmwasser pro Jahr:</p><ul><li>Gaskessel: 15 000 / 0,95 × 0,09 ≈ <strong>1 420 €</strong>,</li><li>Wärmepumpe (SCOP 3,8): 15 000 / 3,8 × 0,20 ≈ <strong>790 €</strong>.</li></ul><p>Eine Ersparnis von 500 – 700 € pro Jahr ist zu heutigen Preisen realistisch und wächst mit günstigem Solarstrom. Umgekehrt drückt ein ungedämmtes Haus mit 65 °C Vorlauf den SCOP unter 3 und verkleinert den Unterschied.</p><h2>Förderung und Gebühren</h2><p>In der Slowakei gibt es für die Wärmepumpe einen Gutschein aus dem Programm Zelená domácnostiam und in Verbindung mit einer Sanierung den Zuschuss aus Obnov dom; für einen Gaskessel gibt es nichts. Der reale Preis der Wärmepumpe nach Förderung liegt daher oft bei 6 000 – 9 000 €. Details im Ratgeber <a href="/de/ratgeber/foerderung-waermepumpen-2026">Förderung für Wärmepumpen 2026</a>.</p><h2>Lebensdauer, Service, Risiken</h2><p>Beide halten bei regelmäßigem Service 15 – 20 Jahre. Der Kessel braucht die jährliche Prüfung und einen Kamin; die Wärmepumpe eine jährliche Kontrolle und — ab 5 t CO₂-Äquivalent Kältemittel — Dichtheitsprüfungen nach der F-Gas-Verordnung. Das Außengerät braucht einen Platz mit Abstand zu Nachbarfenstern (45 – 55 dB(A) in 1 m).</p><h2>Wann beim Gas bleiben</h2><ul><li>Der Kessel ist neu und die Dämmung erst in einigen Jahren geplant.</li><li>Kein Platz für ein Außengerät oder zu schwacher Hausanschluss.</li><li>Das Budget trägt die Anfangsinvestition auch mit Fördervorschuss nicht.</li></ul><h2>Wann auf die Wärmepumpe wechseln</h2><ul><li>Neubau oder Sanierung mit Fußbodenheizung (35 – 40 °C).</li><li>Photovoltaik vorhanden oder geplant.</li><li>Ein Gerät für Heizen, Kühlen und Warmwasser gewünscht.</li></ul><p>Die Amortisation der Preisdifferenz nach Förderung liegt mit diesen Zahlen bei 6 – 10 Jahren. Unsicher bei der Heizlast? <a href="/de/kontakt">Vor-Ort-Termin buchen</a> — die Auslegung ist kostenlos.</p>',
      },
    },
    faq: [
      {
        question: {
          sk: 'Funguje tepelné čerpadlo aj pri −15 °C?',
          en: 'Does a heat pump work at −15 °C?',
          de: 'Funktioniert eine Wärmepumpe auch bei −15 °C?',
          uk: 'Чи працює тепловий насос за −15 °C?',
        },
        answer: {
          sk: 'Áno. Moderné jednotky vzduch–voda kúria do −20 až −25 °C, pri silnom mraze však s nižšou účinnosťou (COP okolo 2). Na slovenské zimy stačí správne dimenzovaný výkon bez plynového záskoku.',
          en: 'Yes. Modern air-to-water units heat down to −20 to −25 °C, though with lower efficiency in hard frost (COP around 2). For Slovak winters a correctly sized unit needs no gas backup.',
          de: 'Ja. Moderne Luft-Wasser-Geräte heizen bis −20 bis −25 °C, bei starkem Frost jedoch mit geringerer Effizienz (COP um 2). Für slowakische Winter genügt eine richtig dimensionierte Anlage ohne Gas-Backup.',
          uk: 'Так. Сучасні насоси повітря–вода гріють до −20…−25 °C, хоча в сильний мороз з нижчою ефективністю (COP близько 2). Для словацької зими правильно підібраний насос не потребує газового резерву.',
        },
      },
      {
        question: {
          sk: 'Musím vymeniť radiátory?',
          en: 'Do I have to replace the radiators?',
          de: 'Muss ich die Heizkörper tauschen?',
          uk: 'Чи треба міняти радіатори?',
        },
        answer: {
          sk: 'Nie vždy. Ak radiátory zvládnu vykúriť dom pri 45 – 50 °C (často po zateplení áno), čerpadlo pracuje účinne. Prepočet urobíme pri obhliadke.',
          en: 'Not always. If the radiators can heat the house at 45 – 50 °C (often true after insulation), the heat pump runs efficiently. We check this at the site visit.',
          de: 'Nicht immer. Wenn die Heizkörper das Haus bei 45 – 50 °C warm bekommen (nach Dämmung oft der Fall), arbeitet die Wärmepumpe effizient. Das prüfen wir beim Ortstermin.',
          uk: 'Не завжди. Якщо радіатори здатні опалювати будинок за 45 – 50 °C (часто так буває після утеплення), тепловий насос працює ефективно. Ми перевіряємо це під час виїзду на заміри.',
        },
      },
      {
        question: {
          sk: 'Aký istič a prípojku potrebujem?',
          en: 'What fuse and connection do I need?',
          de: 'Welche Absicherung und welchen Anschluss brauche ich?',
          uk: 'Який автомат і яке підключення потрібні?',
        },
        answer: {
          sk: 'Čerpadlá do 8 kW zvyčajne bežia na jednej fáze s ističom 20 – 25 A, väčšie potrebujú trojfázovú prípojku. Distribútor pridelí zvýhodnenú sadzbu pre tepelné čerpadlá.',
          en: 'Units up to 8 kW usually run single-phase on a 20 – 25 A breaker; larger ones need a three-phase connection. The grid operator assigns a discounted heat-pump tariff.',
          de: 'Geräte bis 8 kW laufen meist einphasig mit 20 – 25 A, größere brauchen Drehstrom. Der Netzbetreiber gewährt einen vergünstigten Wärmepumpentarif.',
          uk: 'Пристрої до 8 кВт зазвичай працюють від однієї фази з автоматом 20 – 25 А; потужнішим потрібне трифазне підключення. Оператор мережі призначає пільговий тариф для теплових насосів.',
        },
      },
    ],
  },

  {
    key: 'guide-ac-without-outdoor-unit',
    relatedCategoryKey: 'klimatizacie',
    publishedAt: new Date('2026-06-23T08:00:00Z'),
    translations: {
      sk: {
        title: 'Klimatizácia do bytu bez vonkajšej jednotky: aké sú možnosti',
        slug: 'klimatizacia-do-bytu-bez-vonkajsej-jednotky',
        excerpt:
          'Keď správca alebo pamiatkari nedovolia jednotku na fasádu: mobilné, monoblokové a okenné riešenia, ich hlučnosť, spotreba a limity.',
        metaTitle: 'Klimatizácia bez vonkajšej jednotky do bytu — mobilná, monoblok, multi-split',
        metaDescription:
          'Nemôžete dať vonkajšiu jednotku na fasádu? Porovnanie mobilnej klimatizácie, monobloku cez stenu a multi-splitu na balkóne: účinnosť, hluk, cena a čo schváli správca.',
        bodyHtml:
          '<p>V bytových domoch je najčastejšou prekážkou klimatizácie fasáda: správca alebo spoločenstvo vlastníkov nesúhlasí s vonkajšou jednotkou, dom je pamiatkovo chránený alebo jednoducho nie je kam viesť potrubie. Riešení je viac, líšia sa však účinnosťou, hlukom a cenou.</p><h2>1. Mobilná klimatizácia</h2><p>Jednodielne zariadenie na kolieskach s hadicou na odvod teplého vzduchu do okna. Výhody: žiadna montáž, cena 350 – 700 €. Nevýhody: hluk 52 – 60 dB(A) priamo v miestnosti, účinnosť EER okolo 2,6 (nástenný split má 4 – 5) a najmä <em>podtlak</em> — hadica vyfukuje vzduch von a ten sa nasáva späť netesnosťami, teda aj teplý zvonku. Reálny výkon je preto o tretinu nižší, než uvádza štítok. Vhodné na občasné použitie v jednej miestnosti do 25 m².</p><h2>2. Monoblok cez stenu</h2><p>Kompaktná jednotka namontovaná na vnútornej strane obvodovej steny; s vonkajškom ju spájajú dva otvory s priemerom 16 – 20 cm zakryté mriežkami. Zvonku je vidieť len dve mriežky, čo mnohí správcovia akceptujú. Účinnosť je vyššia než pri mobilnej (SEER 5 – 6), hluk vnútri 35 – 45 dB(A). Nevýhody: cena 1 800 – 2 800 € s montážou, prierazy do obvodovej steny (potrebný súhlas), obmedzený výkon do cca 3 kW.</p><h2>3. Multi-split s jednotkou na balkóne alebo streche</h2><p>Ak máte balkón alebo lodžiu, vonkajšia jednotka sa dá umiestniť na podlahu balkóna alebo na konzolu pod parapet tak, aby z ulice nebola vidieť. Jedna vonkajšia jednotka potiahne 2 – 4 vnútorné, takže vyriešite celý byt. Účinnosť a ticho sú najlepšie (vnútorná jednotka od 19 dB(A)). Toto riešenie odporúčame ako prvé, ak správca súhlasí s umiestnením „mimo fasády“.</p><h2>4. Okenná klimatizácia</h2><p>Na Slovensku takmer nedostupná pre plastové okná; má zmysel len pri špecifických okenných otvoroch. Hluk a účinnosť sú porovnateľné s mobilnou.</p><h2>Ako presvedčiť správcu</h2><ul><li>Doložte hlučnosť vonkajšej jednotky (dnes 46 – 50 dB(A) v 1 m, v nočnom režime menej) a výpočet, že na hranici pozemku splní limity.</li><li>Navrhnite umiestnenie na balkón, lodžiu alebo strechu s odvodom kondenzátu do vpuste.</li><li>Ponúknite montáž certifikovanou firmou s revíznou správou — spoločenstvá sa boja hlavne neodborných zásahov do fasády.</li></ul><h2>Zhrnutie</h2><p>Ak je akákoľvek šanca na vonkajšiu jednotku mimo fasády, zvoľte split alebo multi-split — rozdiel v účte za elektrinu a v hluku je zásadný. Monoblok je dobrý kompromis pre jednu miestnosť; mobilnú klimatizáciu berte ako núdzové riešenie. Konkrétne modely nájdete v kategórii <a href="/klimatizacie/mobilne">mobilné klimatizácie</a> a <a href="/klimatizacie/nastenne">nástenné klimatizácie</a>.</p>',
      },
      en: {
        title: 'Air conditioning for a flat without an outdoor unit: your options',
        slug: 'air-conditioning-without-outdoor-unit',
        excerpt:
          'When the building manager or heritage rules forbid a unit on the facade: portable, monobloc and window solutions — noise, consumption and limits.',
        metaTitle: 'Air conditioning without an outdoor unit — portable, monobloc, multi-split',
        metaDescription:
          'No outdoor unit allowed on the facade? Portable air conditioner, through-the-wall monobloc and a multi-split on the balcony compared: efficiency, noise, price and what the building manager approves.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>In apartment buildings the biggest obstacle is the facade: the manager or owners\' association refuses an outdoor unit, the building is listed, or there is simply no route for the piping. There are several solutions, differing in efficiency, noise and price.</p><h2>1. Portable air conditioner</h2><p>A one-piece unit on wheels with a hose exhausting warm air through the window. Pros: no installation, 350 – 700 €. Cons: 52 – 60 dB(A) in the room, EER around 2.6 (a wall split reaches 4 – 5) and above all <em>negative pressure</em> — the hose blows air out and warm outside air is drawn back in through gaps. Real capacity is therefore about a third below the label. Suitable for occasional use in one room up to 25 m².</p><h2>2. Through-the-wall monobloc</h2><p>A compact unit mounted on the inside of the external wall, connected to the outside by two 16 – 20 cm holes covered by grilles. From outside only two grilles are visible, which many managers accept. Efficiency is better than portable (SEER 5 – 6), indoor noise 35 – 45 dB(A). Cons: 1,800 – 2,800 € installed, core drilling through the external wall (consent needed), capacity limited to about 3 kW.</p><h2>3. Multi-split with the unit on a balcony or roof</h2><p>With a balcony or loggia the outdoor unit can sit on the balcony floor or on a bracket below the parapet, invisible from the street. One outdoor unit drives 2 – 4 indoor units, so the whole flat is covered. Efficiency and quietness are best (indoor unit from 19 dB(A)). We recommend this first if the manager agrees to a location "off the facade".</p><h2>4. Window air conditioner</h2><p>Practically unavailable in Slovakia for plastic windows; only makes sense for specific window openings. Noise and efficiency are comparable to portable units.</p><h2>How to convince the building manager</h2><ul><li>Provide the outdoor unit noise data (today 46 – 50 dB(A) at 1 m, less in night mode) and a calculation showing limits are met at the property line.</li><li>Propose a balcony, loggia or roof location with condensate drained to a gully.</li><li>Offer installation by a certified company with an inspection report — associations mostly fear unprofessional facade work.</li></ul><h2>Summary</h2><p>If there is any chance of an outdoor unit off the facade, choose a split or multi-split — the difference in electricity bill and noise is fundamental. A monobloc is a fair compromise for one room; treat a portable unit as an emergency solution. See <a href="/en/air-conditioning/portable">portable air conditioners</a> and <a href="/en/air-conditioning/wall-mounted">wall-mounted units</a>.</p>',
      },
      de: {
        title: 'Klimaanlage für die Wohnung ohne Außengerät: die Möglichkeiten',
        slug: 'klimaanlage-ohne-aussengeraet',
        excerpt:
          'Wenn Hausverwaltung oder Denkmalschutz kein Gerät an der Fassade erlauben: mobile, Monoblock- und Fensterlösungen — Lautstärke, Verbrauch und Grenzen.',
        metaTitle: 'Klimaanlage ohne Außengerät — mobil, Monoblock, Multi-Split',
        metaDescription:
          'Kein Außengerät an der Fassade erlaubt? Mobile Klimaanlage, Wand-Monoblock und Multi-Split am Balkon im Vergleich: Effizienz, Lautstärke, Preis und was die Hausverwaltung genehmigt.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>In Mehrfamilienhäusern ist die Fassade das größte Hindernis: Verwaltung oder Eigentümergemeinschaft lehnen ein Außengerät ab, das Haus steht unter Denkmalschutz oder es gibt schlicht keinen Weg für die Leitungen. Es gibt mehrere Lösungen, die sich in Effizienz, Lautstärke und Preis unterscheiden.</p><h2>1. Mobile Klimaanlage</h2><p>Ein einteiliges Gerät auf Rollen mit Abluftschlauch zum Fenster. Vorteile: keine Montage, 350 – 700 €. Nachteile: 52 – 60 dB(A) direkt im Raum, EER um 2,6 (ein Wand-Splitgerät erreicht 4 – 5) und vor allem <em>Unterdruck</em> — der Schlauch bläst Luft hinaus, warme Außenluft strömt durch Ritzen nach. Die reale Leistung liegt daher rund ein Drittel unter dem Etikett. Geeignet für gelegentlichen Einsatz in einem Raum bis 25 m².</p><h2>2. Wand-Monoblock</h2><p>Ein Kompaktgerät an der Innenseite der Außenwand, mit außen durch zwei Bohrungen von 16 – 20 cm mit Gittern verbunden. Von außen sind nur zwei Gitter sichtbar, was viele Verwaltungen akzeptieren. Effizienz besser als mobil (SEER 5 – 6), Innenlautstärke 35 – 45 dB(A). Nachteile: 1 800 – 2 800 € montiert, Kernbohrungen durch die Außenwand (Zustimmung nötig), Leistung auf etwa 3 kW begrenzt.</p><h2>3. Multi-Split mit Gerät auf Balkon oder Dach</h2><p>Mit Balkon oder Loggia kann das Außengerät auf dem Balkonboden oder an einer Konsole unter der Brüstung stehen, von der Straße unsichtbar. Ein Außengerät versorgt 2 – 4 Innengeräte, also die ganze Wohnung. Effizienz und Ruhe sind am besten (Innengerät ab 19 dB(A)). Diese Lösung empfehlen wir zuerst, wenn die Verwaltung einem Standort „abseits der Fassade“ zustimmt.</p><h2>4. Fensterklimagerät</h2><p>In der Slowakei für Kunststofffenster praktisch nicht verfügbar; nur bei speziellen Fensteröffnungen sinnvoll. Lautstärke und Effizienz wie bei mobilen Geräten.</p><h2>So überzeugen Sie die Hausverwaltung</h2><ul><li>Legen Sie die Schalldaten des Außengeräts vor (heute 46 – 50 dB(A) in 1 m, im Nachtmodus weniger) und eine Berechnung, dass die Grenzwerte an der Grundstücksgrenze eingehalten werden.</li><li>Schlagen Sie Balkon, Loggia oder Dach mit Kondensatablauf in einen Gully vor.</li><li>Bieten Sie die Montage durch einen zertifizierten Betrieb mit Prüfbericht an — Gemeinschaften fürchten vor allem unsachgemäße Eingriffe in die Fassade.</li></ul><h2>Fazit</h2><p>Gibt es irgendeine Chance auf ein Außengerät abseits der Fassade, wählen Sie Split oder Multi-Split — der Unterschied bei Stromrechnung und Lautstärke ist grundlegend. Der Monoblock ist ein guter Kompromiss für einen Raum; das mobile Gerät ist die Notlösung. Modelle finden Sie unter <a href="/de/klimaanlagen/mobil">mobile Klimaanlagen</a> und <a href="/de/klimaanlagen/wandgeraete">Wandgeräte</a>.</p>',
      },
    },
    faq: [
      {
        question: {
          sk: 'Je mobilná klimatizácia s dvomi hadicami lepšia?',
          en: 'Is a dual-hose portable unit better?',
          de: 'Ist ein mobiles Gerät mit zwei Schläuchen besser?',
          uk: 'Чи кращий мобільний кондиціонер із двома шлангами?',
        },
        answer: {
          sk: 'Áno — druhá hadica nasáva vzduch zvonku na chladenie kondenzátora, takže v miestnosti nevzniká podtlak. Účinnosť je o 20 – 30 % vyššia, hluk zostáva.',
          en: 'Yes — the second hose draws outside air to cool the condenser, so no negative pressure builds up in the room. Efficiency is 20 – 30 % better; noise remains.',
          de: 'Ja — der zweite Schlauch saugt Außenluft zur Kühlung des Verflüssigers an, sodass kein Unterdruck entsteht. Die Effizienz ist 20 – 30 % höher, die Lautstärke bleibt.',
          uk: 'Так — другий шланг забирає зовнішнє повітря для охолодження конденсатора, тож у кімнаті не виникає розрідження. Ефективність на 20 – 30 % краща; шум залишається.',
        },
      },
      {
        question: {
          sk: 'Potrebujem na monoblok stavebné povolenie?',
          en: 'Do I need a permit for a monobloc?',
          de: 'Brauche ich für den Monoblock eine Genehmigung?',
          uk: 'Чи потрібен дозвіл на моноблок?',
        },
        answer: {
          sk: 'Prierazy do obvodovej steny sú zásahom do spoločných častí domu — potrebný je súhlas spoločenstva vlastníkov; stavebné povolenie spravidla nie, ohlásenie podľa rozsahu áno.',
          en: "Core holes in the external wall affect the common parts of the building — the owners' association must agree; a building permit is usually not needed, a notification may be.",
          de: 'Kernbohrungen in der Außenwand betreffen das Gemeinschaftseigentum — die Eigentümergemeinschaft muss zustimmen; eine Baugenehmigung ist meist nicht nötig, eine Anzeige je nach Umfang schon.',
          uk: 'Отвори в зовнішній стіні стосуються спільних частин будинку — потрібна згода об’єднання власників; будівельний дозвіл зазвичай не потрібен, але може знадобитися повідомлення.',
        },
      },
    ],
  },

  {
    key: 'guide-subsidies-2026',
    relatedCategoryKey: 'tepelne-cerpadla',
    publishedAt: new Date('2026-07-01T08:00:00Z'),
    translations: {
      sk: {
        title: 'Dotácie na tepelné čerpadlá 2026: Zelená domácnostiam a Obnov dom',
        slug: 'dotacie-na-tepelne-cerpadla-2026',
        excerpt:
          'Kto môže žiadať, koľko dostane, ako prebieha vydanie poukážky a na čo si dať pozor pri výbere zariadenia a montážnika.',
        metaTitle: 'Dotácie na tepelné čerpadlá 2026 — Zelená domácnostiam, Obnov dom',
        metaDescription:
          'Prehľad podpory na tepelné čerpadlá v roku 2026: poukážky Zelená domácnostiam, príspevok Obnov dom, podmienky, postup žiadosti a časté chyby.',
        bodyHtml:
          '<p>Tepelné čerpadlo je dnes najviac podporovaným zdrojom tepla pre domácnosti. Podpora prichádza z dvoch programov, ktoré sa dajú za určitých podmienok kombinovať. Sadzby a alokácie sa v priebehu roka menia — pred objednávkou si vždy overte aktuálny stav na stránkach SIEA a SAŽP. <!-- REVIEW: facts — sadzby platné v čase písania (leto 2026) --></p><h2>Zelená domácnostiam (SIEA)</h2><p>Program financovaný z eurofondov poskytuje <strong>poukážku</strong> na inštaláciu tepelného čerpadla v rodinnom dome (a bytových domoch cez správcu). Výška podpory sa počíta na kilowatt inštalovaného výkonu s hornou hranicou na jednu inštaláciu; zvýhodnené sú domácnosti, ktoré nahradia kotol na tuhé palivo, a domy v okresoch so zhoršenou kvalitou ovzdušia.</p><ol><li>Skontrolujte, či je vybrané zariadenie v <em>zozname oprávnených zariadení</em> a montážnik v <em>zozname oprávnených zhotoviteľov</em> — inak poukážku nepreplatia.</li><li>Zhotoviteľ podá žiadosť o poukážku vo vašom mene cez informačný systém programu.</li><li>Po vydaní poukážky sa inštalácia zrealizuje v stanovenej lehote (spravidla 3 mesiace) a poukážka sa uplatní priamo pri fakturácii — zaplatíte len rozdiel.</li></ol><h2>Obnov dom (SAŽP)</h2><p>Program z Plánu obnovy podporuje komplexnú obnovu rodinných domov (zateplenie, okná, zdroj tepla). Tepelné čerpadlo je oprávnený výdavok, ak spolu s ostatnými opatreniami dosiahnete požadovanú úsporu primárnej energie (spravidla 30 %). Príspevok sa vypláca po dokončení na základe dokladov; podmienkou je energetický certifikát pred a po obnove.</p><h2>Čo sa oplatí kombinovať</h2><ul><li>Zateplenie + čerpadlo: menšia tepelná strata = menší (lacnejší) výkon čerpadla a vyšší SCOP.</li><li>Fotovoltika + čerpadlo: v Zelenej domácnostiam možno žiadať aj na fotovoltiku; vlastná elektrina znižuje prevádzkové náklady o ďalších 30 – 40 %.</li></ul><h2>Časté chyby</h2><ul><li>Objednanie zariadenia, ktoré nie je v zozname oprávnených — dodatočne sa doplniť nedá.</li><li>Začatie inštalácie pred vydaním poukážky (v Zelenej domácnostiam) alebo pred podaním žiadosti (Obnov dom).</li><li>Chýbajúca revízna správa elektroinštalácie alebo protokol o uvedení do prevádzky.</li></ul><h2>Ako to riešime my</h2><p>Sme registrovaným zhotoviteľom; pri obhliadke navrhneme výkon, skontrolujeme, či model spĺňa podmienky programu, a žiadosť o poukážku podáme za vás. Aktuálnu výšku podpory pre konkrétny model vám povieme pri cenovej ponuke. Pozrite si <a href="/tepelne-cerpadla">tepelné čerpadlá skladom</a> alebo <a href="/kontakt">požiadajte o obhliadku</a>.</p>',
      },
      en: {
        title: 'Heat pump subsidies 2026: Zelená domácnostiam and Obnov dom',
        slug: 'heat-pump-subsidies-2026',
        excerpt:
          'Who can apply, how much you get, how the voucher is issued and what to watch when choosing the unit and the installer.',
        metaTitle: 'Heat pump subsidies 2026 — Zelená domácnostiam, Obnov dom',
        metaDescription:
          'Overview of Slovak support for heat pumps in 2026: Zelená domácnostiam vouchers, the Obnov dom grant, conditions, application steps and common mistakes.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>The heat pump is today the most subsidised heat source for households in Slovakia. Support comes from two programmes that can be combined under certain conditions. Rates and allocations change during the year — always check the current status on the SIEA and SAŽP websites before ordering. <!-- REVIEW: facts — rates as of summer 2026 --></p><h2>Zelená domácnostiam (SIEA)</h2><p>The EU-funded programme provides a <strong>voucher</strong> for installing a heat pump in a family house (and in apartment buildings via the manager). Support is calculated per kilowatt of installed capacity with a cap per installation; households replacing a solid-fuel boiler and houses in districts with poor air quality get a bonus.</p><ol><li>Check that the chosen unit is on the <em>list of eligible devices</em> and the installer on the <em>list of eligible contractors</em> — otherwise the voucher is not paid.</li><li>The contractor files the voucher application on your behalf in the programme\'s system.</li><li>After the voucher is issued the installation is completed within the set period (usually 3 months) and the voucher is applied directly on the invoice — you pay only the difference.</li></ol><h2>Obnov dom (SAŽP)</h2><p>The Recovery Plan programme supports comprehensive renovation of family houses (insulation, windows, heat source). A heat pump is an eligible cost if, together with the other measures, you reach the required primary energy saving (usually 30 %). The grant is paid after completion on the basis of documents; an energy certificate before and after renovation is required.</p><h2>What to combine</h2><ul><li>Insulation + heat pump: lower heat loss = smaller (cheaper) heat pump and higher SCOP.</li><li>Photovoltaics + heat pump: Zelená domácnostiam also covers PV; your own electricity cuts running costs by another 30 – 40 %.</li></ul><h2>Common mistakes</h2><ul><li>Ordering a unit that is not on the eligible list — it cannot be added later.</li><li>Starting the installation before the voucher is issued (Zelená domácnostiam) or before the application is filed (Obnov dom).</li><li>Missing electrical inspection report or commissioning protocol.</li></ul><h2>How we handle it</h2><p>We are a registered contractor; at the site visit we size the unit, check that the model meets the programme conditions and file the voucher application for you. We quote the current support for a specific model with the offer. See <a href="/en/heat-pumps">heat pumps in stock</a> or <a href="/en/contact">request a site visit</a>.</p>',
      },
      de: {
        title: 'Förderung für Wärmepumpen 2026: Zelená domácnostiam und Obnov dom',
        slug: 'foerderung-waermepumpen-2026',
        excerpt:
          'Wer beantragen kann, wie viel es gibt, wie der Gutschein ausgestellt wird und worauf bei Gerät und Installateur zu achten ist.',
        metaTitle: 'Förderung für Wärmepumpen 2026 — Zelená domácnostiam, Obnov dom',
        metaDescription:
          'Überblick über die slowakische Förderung von Wärmepumpen 2026: Gutscheine Zelená domácnostiam, Zuschuss Obnov dom, Bedingungen, Antragsablauf und häufige Fehler.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>Die Wärmepumpe ist heute die am stärksten geförderte Wärmequelle für Haushalte in der Slowakei. Die Förderung kommt aus zwei Programmen, die sich unter bestimmten Bedingungen kombinieren lassen. Sätze und Budgets ändern sich im Jahresverlauf — prüfen Sie vor der Bestellung immer den aktuellen Stand bei SIEA und SAŽP. <!-- REVIEW: facts — Sätze Stand Sommer 2026 --></p><h2>Zelená domácnostiam (SIEA)</h2><p>Das EU-finanzierte Programm gewährt einen <strong>Gutschein</strong> für die Installation einer Wärmepumpe im Einfamilienhaus (und in Mehrfamilienhäusern über die Verwaltung). Die Förderung wird pro Kilowatt installierter Leistung mit einer Obergrenze je Anlage berechnet; Haushalte, die einen Festbrennstoffkessel ersetzen, und Häuser in Bezirken mit schlechter Luftqualität erhalten einen Bonus.</p><ol><li>Prüfen Sie, ob das gewählte Gerät in der <em>Liste der förderfähigen Geräte</em> und der Installateur in der <em>Liste der zugelassenen Betriebe</em> steht — sonst wird der Gutschein nicht ausgezahlt.</li><li>Der Betrieb stellt den Gutscheinantrag in Ihrem Namen im Programmsystem.</li><li>Nach Ausstellung wird die Installation innerhalb der Frist (meist 3 Monate) abgeschlossen und der Gutschein direkt auf der Rechnung verrechnet — Sie zahlen nur die Differenz.</li></ol><h2>Obnov dom (SAŽP)</h2><p>Das Programm aus dem Aufbauplan fördert die umfassende Sanierung von Einfamilienhäusern (Dämmung, Fenster, Wärmequelle). Die Wärmepumpe ist förderfähig, wenn Sie zusammen mit den übrigen Maßnahmen die geforderte Primärenergieeinsparung (meist 30 %) erreichen. Der Zuschuss wird nach Abschluss gegen Belege ausgezahlt; Energieausweis vor und nach der Sanierung ist Pflicht.</p><h2>Sinnvolle Kombinationen</h2><ul><li>Dämmung + Wärmepumpe: geringere Heizlast = kleinere (günstigere) Wärmepumpe und höherer SCOP.</li><li>Photovoltaik + Wärmepumpe: Zelená domácnostiam fördert auch PV; eigener Strom senkt die Betriebskosten um weitere 30 – 40 %.</li></ul><h2>Häufige Fehler</h2><ul><li>Bestellung eines Geräts, das nicht auf der Liste steht — nachträglich nicht möglich.</li><li>Beginn der Installation vor Ausstellung des Gutscheins (Zelená domácnostiam) bzw. vor Antragstellung (Obnov dom).</li><li>Fehlender Elektro-Prüfbericht oder Inbetriebnahmeprotokoll.</li></ul><h2>So machen wir es</h2><p>Wir sind registrierter Betrieb; beim Ortstermin legen wir die Leistung aus, prüfen die Programmbedingungen für das Modell und stellen den Gutscheinantrag für Sie. Die aktuelle Förderhöhe für ein konkretes Modell nennen wir im Angebot. Siehe <a href="/de/waermepumpen">Wärmepumpen auf Lager</a> oder <a href="/de/kontakt">Ortstermin anfragen</a>.</p>',
      },
    },
    faq: [
      {
        question: {
          sk: 'Dá sa dotácia získať aj na klimatizáciu?',
          en: 'Can I get a subsidy for an air conditioner?',
          de: 'Gibt es Förderung auch für Klimaanlagen?',
          uk: 'Чи можна отримати субсидію на кондиціонер?',
        },
        answer: {
          sk: 'Zelená domácnostiam podporuje tepelné čerpadlá vzduch–vzduch len ak sú hlavným zdrojom vykurovania a sú v zozname oprávnených zariadení; bežná nástenná klimatizácia na chladenie podporovaná nie je.',
          en: 'Zelená domácnostiam supports air-to-air heat pumps only when they are the main heating source and on the eligible list; an ordinary wall air conditioner for cooling is not subsidised.',
          de: 'Zelená domácnostiam fördert Luft-Luft-Wärmepumpen nur, wenn sie die Hauptheizquelle sind und auf der Liste stehen; eine gewöhnliche Wandklimaanlage zum Kühlen wird nicht gefördert.',
          uk: 'Zelená domácnostiam підтримує теплові насоси повітря–повітря лише тоді, коли вони є основним джерелом опалення і внесені до переліку прийнятних; звичайний настінний кондиціонер для охолодження не субсидують.',
        },
      },
      {
        question: {
          sk: 'Musím dotáciu vrátiť, ak dom predám?',
          en: 'Do I have to repay if I sell the house?',
          de: 'Muss ich zurückzahlen, wenn ich das Haus verkaufe?',
          uk: 'Чи треба повертати субсидію, якщо продати будинок?',
        },
        answer: {
          sk: 'Zariadenie musí zostať v prevádzke počas doby udržateľnosti (spravidla 2 – 5 rokov podľa programu); pri predaji prechádza povinnosť na nového vlastníka, dotácia sa nevracia.',
          en: 'The unit must stay in operation for the sustainability period (usually 2 – 5 years depending on the programme); on sale the obligation passes to the new owner, nothing is repaid.',
          de: 'Die Anlage muss während der Bindungsfrist (je nach Programm 2 – 5 Jahre) in Betrieb bleiben; beim Verkauf geht die Pflicht auf den neuen Eigentümer über, zurückgezahlt wird nichts.',
          uk: 'Пристрій має залишатися в експлуатації протягом періоду сталості (зазвичай 2 – 5 років залежно від програми); під час продажу зобов’язання переходить на нового власника, повертати нічого не потрібно.',
        },
      },
    ],
  },

  {
    key: 'guide-cleaning-frequency',
    relatedCategoryKey: 'sluzby',
    publishedAt: new Date('2026-07-08T08:00:00Z'),
    translations: {
      sk: {
        title: 'Ako často čistiť klimatizáciu a čo zvládnete sami',
        slug: 'ako-casto-cistit-klimatizaciu',
        excerpt:
          'Filtre každé 2 týždne v sezóne, výparník a vaňa kondenzátu raz ročne odborne — návod krok za krokom a čo sa stane, keď údržbu zanedbáte.',
        metaTitle: 'Ako často čistiť klimatizáciu — filtre, výparník, dezinfekcia',
        metaDescription:
          'Intervaly čistenia klimatizácie: filtre, výparník, vaňa kondenzátu, vonkajšia jednotka. Čo urobíte sami za 10 minút a kedy volať servis. Vplyv na spotrebu a záruku.',
        bodyHtml:
          '<p>Znečistená klimatizácia chladí horšie, spotrebuje viac elektriny a začne páchnuť — vo vlhkom výparníku sa množia baktérie a plesne. Väčšinu údržby pritom zvládnete sami za pár minút; odborný servis stačí raz ročne.</p><h2>Čo robiť sami</h2><h3>Prachové filtre — každé 2 týždne v sezóne</h3><p>Odklopte predný kryt vnútornej jednotky, vytiahnite sieťkové filtre, opláchnite ich vlažnou vodou (bez saponátu na jemné vrstvy), nechajte uschnúť a vložte späť. Zanesený filter zníži výkon o 10 – 15 % a zvýši spotrebu.</p><h3>Kryt a lamely — raz mesačne</h3><p>Utrite vlhkou handrou; nepoužívajte rozpúšťadlá. Skontrolujte, či z odvodu kondenzátu vonku kvapká voda — ak nie a jednotka chladí, môže byť odvod upchatý.</p><h3>Vonkajšia jednotka — na jar a na jeseň</h3><p>Odstráňte lístie a nečistoty z lamiel výmenníka, opatrne opláchnite vodou zhora nadol. Zachovajte 30 – 50 cm voľného priestoru okolo jednotky.</p><h2>Čo nechať na servis — raz ročne</h2><ul><li>chemické čistenie výparníka a vane kondenzátu (odstránenie biofilmu, dezinfekcia),</li><li>prečistenie odvodu kondenzátu tlakom,</li><li>kontrola tlaku chladiva a tesnosti spojov (u zariadení s náplňou nad 5 t CO₂-ekv. je kontrola tesnosti povinná podľa nariadenia o F-plynoch),</li><li>kontrola elektrických spojov a ističa, meranie prúdu kompresora,</li><li>čistenie ventilátora vnútornej jednotky (najčastejší zdroj hluku a zápachu).</li></ul><p>Ideálny termín je apríl – máj pred sezónou; pri celoročnom vykurovaní klimatizáciou aj v septembri.</p><h2>Prečo to nezanedbať</h2><p>Zanesený výparník znižuje SEER reálne o 20 – 30 %, kompresor beží dlhšie a skôr sa opotrebuje. Výrobcovia podmieňujú predĺženú komerčnú záruku pravidelným servisom — doklad o ročnej prehliadke si preto odložte. Zápach po zapnutí je takmer vždy plesňou vo vani kondenzátu; „osviežovače“ ho neriešia, chemické čistenie áno.</p><h2>Koľko to stojí</h2><p>Ročný servis nástennej split klimatizácie vyjde na 60 – 90 € za jednotku, multi-split so zľavou za ďalšie jednotky. Servisnú prehliadku si môžete objednať v kategórii <a href="/sluzby">služby</a>; pri zariadeniach kúpených u nás vás na termín upozorníme e-mailom.</p>',
      },
      en: {
        title: 'How often to clean an air conditioner and what you can do yourself',
        slug: 'how-often-to-clean-an-air-conditioner',
        excerpt:
          'Filters every 2 weeks in season, evaporator and condensate tray professionally once a year — a step-by-step guide and what happens if you skip maintenance.',
        metaTitle: 'How often to clean an air conditioner — filters, evaporator, disinfection',
        metaDescription:
          'Cleaning intervals for air conditioners: filters, evaporator, condensate tray, outdoor unit. What you can do yourself in 10 minutes and when to call service. Impact on consumption and warranty.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>A dirty air conditioner cools worse, uses more electricity and starts to smell — bacteria and mould thrive on a damp evaporator. Most maintenance takes you a few minutes; professional service once a year is enough.</p><h2>Do it yourself</h2><h3>Dust filters — every 2 weeks in season</h3><p>Open the front panel of the indoor unit, pull out the mesh filters, rinse them in lukewarm water (no detergent on fine coatings), let them dry and put them back. A clogged filter cuts capacity by 10 – 15 % and raises consumption.</p><h3>Casing and louvres — monthly</h3><p>Wipe with a damp cloth; no solvents. Check that water drips from the condensate outlet outside — if not while cooling, the drain may be blocked.</p><h3>Outdoor unit — spring and autumn</h3><p>Remove leaves and dirt from the coil fins, rinse gently top to bottom. Keep 30 – 50 cm clear around the unit.</p><h2>Leave to service — once a year</h2><ul><li>chemical cleaning of the evaporator and condensate tray (biofilm removal, disinfection),</li><li>pressure-flushing the condensate drain,</li><li>refrigerant pressure and joint tightness check (leak checks are mandatory under the F-gas regulation above 5 t CO₂ eq.),</li><li>electrical connections and breaker check, compressor current measurement,</li><li>indoor fan cleaning (the most common source of noise and smell).</li></ul><p>The ideal time is April – May before the season; with year-round heating also September.</p><h2>Why not to skip it</h2><p>A fouled evaporator really lowers SEER by 20 – 30 %, the compressor runs longer and wears sooner. Manufacturers condition the extended commercial guarantee on regular service — keep the annual inspection record. Smell on start-up is almost always mould in the condensate tray; "fresheners" do not fix it, chemical cleaning does.</p><h2>What it costs</h2><p>Annual service of a wall split unit is 60 – 90 € per unit, multi-split with a discount for additional units. Book a service visit in the <a href="/en/services">services</a> category; for units bought from us we remind you by e-mail.</p>',
      },
      de: {
        title: 'Wie oft die Klimaanlage reinigen — und was Sie selbst schaffen',
        slug: 'wie-oft-klimaanlage-reinigen',
        excerpt:
          'Filter alle 2 Wochen in der Saison, Verdampfer und Kondensatwanne einmal jährlich fachmännisch — Schritt für Schritt und was passiert, wenn man die Wartung vernachlässigt.',
        metaTitle: 'Wie oft Klimaanlage reinigen — Filter, Verdampfer, Desinfektion',
        metaDescription:
          'Reinigungsintervalle für Klimaanlagen: Filter, Verdampfer, Kondensatwanne, Außengerät. Was Sie in 10 Minuten selbst erledigen und wann der Service kommt. Auswirkung auf Verbrauch und Garantie.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>Eine verschmutzte Klimaanlage kühlt schlechter, verbraucht mehr Strom und beginnt zu riechen — auf dem feuchten Verdampfer vermehren sich Bakterien und Schimmel. Den Großteil der Wartung erledigen Sie selbst in wenigen Minuten; ein Fachservice einmal jährlich genügt.</p><h2>Selbst erledigen</h2><h3>Staubfilter — alle 2 Wochen in der Saison</h3><p>Frontklappe des Innengeräts öffnen, Netzfilter herausziehen, mit lauwarmem Wasser abspülen (kein Spülmittel auf feinen Beschichtungen), trocknen lassen und einsetzen. Ein zugesetzter Filter mindert die Leistung um 10 – 15 % und erhöht den Verbrauch.</p><h3>Gehäuse und Lamellen — monatlich</h3><p>Mit feuchtem Tuch abwischen; keine Lösungsmittel. Prüfen, ob außen Wasser aus dem Kondensatablauf tropft — wenn nicht bei Kühlbetrieb, kann der Ablauf verstopft sein.</p><h3>Außengerät — Frühjahr und Herbst</h3><p>Laub und Schmutz von den Lamellen entfernen, vorsichtig von oben nach unten abspülen. 30 – 50 cm Freiraum um das Gerät einhalten.</p><h2>Dem Service überlassen — einmal jährlich</h2><ul><li>chemische Reinigung von Verdampfer und Kondensatwanne (Biofilm entfernen, desinfizieren),</li><li>Kondensatablauf mit Druck durchspülen,</li><li>Kältemitteldruck und Dichtheit der Verbindungen prüfen (ab 5 t CO₂-Äq. ist die Dichtheitsprüfung nach F-Gas-Verordnung Pflicht),</li><li>elektrische Anschlüsse und Absicherung prüfen, Verdichterstrom messen,</li><li>Lüfter des Innengeräts reinigen (häufigste Quelle von Lärm und Geruch).</li></ul><p>Idealer Termin ist April – Mai vor der Saison; bei ganzjährigem Heizen auch September.</p><h2>Warum nicht vernachlässigen</h2><p>Ein verschmutzter Verdampfer senkt den SEER real um 20 – 30 %, der Verdichter läuft länger und verschleißt früher. Hersteller knüpfen die verlängerte Garantie an regelmäßigen Service — den Nachweis der Jahresinspektion aufbewahren. Geruch beim Einschalten ist fast immer Schimmel in der Kondensatwanne; „Erfrischer“ helfen nicht, chemische Reinigung schon.</p><h2>Was es kostet</h2><p>Der Jahresservice eines Wand-Splitgeräts kostet 60 – 90 € pro Gerät, Multi-Split mit Rabatt für weitere Geräte. Den Servicetermin buchen Sie in der Kategorie <a href="/de/leistungen">Leistungen</a>; bei uns gekaufte Geräte erinnern wir per E-Mail.</p>',
      },
    },
    faq: [
      {
        question: {
          sk: 'Môžem filtre umývať v umývačke?',
          en: 'Can I wash the filters in a dishwasher?',
          de: 'Kann ich die Filter in der Spülmaschine waschen?',
          uk: 'Чи можна мити фільтри в посудомийній машині?',
        },
        answer: {
          sk: 'Nie — vysoká teplota a saponát poškodia sieťku aj antibakteriálnu vrstvu. Stačí vlažná voda a mäkká kefka.',
          en: 'No — high temperature and detergent damage the mesh and its antibacterial coating. Lukewarm water and a soft brush are enough.',
          de: 'Nein — hohe Temperatur und Spülmittel beschädigen Netz und antibakterielle Beschichtung. Lauwarmes Wasser und eine weiche Bürste genügen.',
          uk: 'Ні — висока температура й миючий засіб пошкоджують сітку та її антибактеріальне покриття. Достатньо теплої води й м’якої щітки.',
        },
      },
      {
        question: {
          sk: 'Klimatizácia kvapká dovnútra — čo s tým?',
          en: 'The unit drips indoors — what now?',
          de: 'Die Anlage tropft innen — was tun?',
          uk: 'З блоку капає всередину — що робити?',
        },
        answer: {
          sk: 'Najčastejšie upchatý odvod kondenzátu alebo znečistená vaňa. Vypnite chladenie a objednajte servis; pri jednotkách s čerpadlom kondenzátu môže ísť o jeho poruchu.',
          en: 'Usually a blocked condensate drain or a dirty tray. Stop cooling and book service; with a condensate pump it may have failed.',
          de: 'Meist ein verstopfter Kondensatablauf oder eine verschmutzte Wanne. Kühlung ausschalten und Service buchen; bei Geräten mit Kondensatpumpe kann diese defekt sein.',
          uk: 'Зазвичай це забитий дренаж конденсату або брудний піддон. Припиніть охолодження і замовте сервіс; якщо встановлено помпу конденсату, вона могла вийти з ладу.',
        },
      },
    ],
  },

  {
    key: 'guide-r32-vs-r290',
    relatedCategoryKey: 'klimatizacie',
    publishedAt: new Date('2026-07-15T08:00:00Z'),
    translations: {
      sk: {
        title: 'Aké chladivo je najlepšie: R32 vs. R290 (a čo bolo s R410A)',
        slug: 'chladivo-r32-vs-r290',
        excerpt:
          'GWP, horľavosť, účinnosť a čo znamená nariadenie o F-plynoch 2024/573 pre kúpu klimatizácie a tepelného čerpadla v najbližších rokoch.',
        metaTitle:
          'Chladivo R32 vs. R290 — GWP, bezpečnosť, budúcnosť podľa nariadenia o F-plynoch',
        metaDescription:
          'Porovnanie chladív R32 a R290 (propán) v klimatizáciách a tepelných čerpadlách: GWP, horľavosť, účinnosť, servis a časový plán nariadenia (EÚ) 2024/573.',
        bodyHtml:
          '<p>Chladivo je pracovná látka, ktorá prenáša teplo medzi vnútornou a vonkajšou jednotkou. Rozhoduje o účinnosti, bezpečnostných požiadavkách na montáž a — po prijatí nariadenia (EÚ) 2024/573 — aj o tom, či sa zariadenie bude smieť o pár rokov predávať a servisovať.</p><h2>Prečo skončilo R410A</h2><p>R410A má potenciál globálneho otepľovania (GWP) 2 088. Od roku 2025 nariadenie zakazuje uvádzať na trh malé split klimatizácie s chladivom nad GWP 750, takže nové zariadenia s R410A už nekúpite. Existujúce sa smú prevádzkovať a servisovať, doplňovanie regenerovaným chladivom je však stále drahšie.</p><h2>R32 — dnešný štandard</h2><ul><li>GWP 675 — trikrát menej ako R410A, pri rovnakom výkone stačí o 20 – 30 % menšia náplň.</li><li>Mierne horľavé (trieda A2L): pri bežnej montáži nástennej klimatizácie do 3 kg náplne nevyžaduje špeciálne opatrenia nad rámec normy EN 378.</li><li>Účinnosť o niekoľko percent vyššia než R410A; väčšina dnešných modelov Daikin a Mitsubishi Electric v našej ponuke.</li></ul><h2>R290 (propán) — nastupujúce chladivo</h2><ul><li>GWP 3 — prakticky nulový vplyv na klímu; nespadá pod obmedzenia F-plynov.</li><li>Vysoko horľavé (trieda A3): platí obmedzenie náplne podľa objemu miestnosti a bezpečnostné odstupy; preto sa dnes používa najmä v <em>monoblokových</em> tepelných čerpadlách, kde je celý okruh vonku, a v mobilných klimatizáciách s malou náplňou.</li><li>Termodynamicky výborné — tepelné čerpadlá s R290 dosahujú vyššie teploty vykurovacej vody (do 75 °C) a vysoký SCOP.</li></ul><h2>Časový plán nariadenia 2024/573 (výber)</h2><ul><li><strong>2025</strong>: zákaz nových split klimatizácií do 12 kW s GWP ≥ 750 (koniec R410A).</li><li><strong>2027</strong>: zákaz monoblokových tepelných čerpadiel a klimatizácií do 12 kW s F-plynmi s GWP ≥ 150 (R32 monoblok končí, R290 pokračuje).</li><li><strong>2029</strong>: rozšírenie na split systémy do 12 kW s GWP ≥ 150 — pre nástenné klimatizácie s R32 sa čaká výnimka alebo prechod na alternatívy (R454C, R290 s bezpečnostnými úpravami).</li><li><strong>2032/2035</strong>: ďalšie stupne až po úplný zákaz F-plynov v malých zariadeniach.</li></ul><p><!-- REVIEW: facts — dátumy overiť proti aktuálnemu zneniu prílohy IV --></p><h2>Čo to znamená pre vás dnes</h2><ul><li>Nástenná klimatizácia s R32 je bezpečná voľba na 15 – 20 rokov: prevádzka a servis zostávajú povolené, chladivo bude dostupné.</li><li>Pri tepelnom čerpadle vzduch–voda zvážte monoblok s R290: vyššia teplota vody, žiadne F-plyny, jednoduchšia montáž bez zásahu do okruhu.</li><li>Pri každom zariadení uvádzame typ chladiva, GWP a náplň v kg — nájdete ich v parametroch aj na karte produktu.</li></ul><p>Chladivo je jedným z dôvodov, prečo split zariadenia smie montovať len certifikovaná osoba: <a href="/montaz">ako prebieha montáž</a>.</p>',
      },
      en: {
        title: 'Which refrigerant is best: R32 vs. R290 (and what happened to R410A)',
        slug: 'refrigerant-r32-vs-r290',
        excerpt:
          'GWP, flammability, efficiency and what F-gas Regulation 2024/573 means for buying an air conditioner or heat pump in the coming years.',
        metaTitle: 'Refrigerant R32 vs. R290 — GWP, safety, future under the F-gas regulation',
        metaDescription:
          'R32 and R290 (propane) in air conditioners and heat pumps compared: GWP, flammability, efficiency, service and the timeline of Regulation (EU) 2024/573.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>The refrigerant is the working fluid that carries heat between the indoor and outdoor unit. It determines efficiency, installation safety requirements and — since Regulation (EU) 2024/573 — whether a unit may still be sold and serviced in a few years.</p><h2>Why R410A ended</h2><p>R410A has a global warming potential (GWP) of 2,088. From 2025 the regulation bans placing small split air conditioners with refrigerant above GWP 750 on the market, so new R410A units are no longer sold. Existing ones may be operated and serviced, but topping up with reclaimed refrigerant keeps getting more expensive.</p><h2>R32 — today\'s standard</h2><ul><li>GWP 675 — a third of R410A, and 20 – 30 % less charge for the same capacity.</li><li>Mildly flammable (class A2L): a normal wall-unit installation with up to 3 kg charge needs no measures beyond EN 378.</li><li>A few percent more efficient than R410A; most current Daikin and Mitsubishi Electric models in our range.</li></ul><h2>R290 (propane) — the coming refrigerant</h2><ul><li>GWP 3 — practically no climate impact; outside the F-gas restrictions.</li><li>Highly flammable (class A3): charge limits per room volume and safety clearances apply; hence used today mainly in <em>monobloc</em> heat pumps with the whole circuit outdoors, and in portable units with small charges.</li><li>Thermodynamically excellent — R290 heat pumps reach higher flow temperatures (up to 75 °C) and high SCOP.</li></ul><h2>Timeline of Regulation 2024/573 (selection)</h2><ul><li><strong>2025</strong>: ban on new split air conditioners up to 12 kW with GWP ≥ 750 (end of R410A).</li><li><strong>2027</strong>: ban on monobloc heat pumps and air conditioners up to 12 kW with F-gases of GWP ≥ 150 (R32 monobloc ends, R290 continues).</li><li><strong>2029</strong>: extension to split systems up to 12 kW with GWP ≥ 150 — for R32 wall units an exemption or a switch to alternatives (R454C, R290 with safety measures) is expected.</li><li><strong>2032/2035</strong>: further steps up to a full ban of F-gases in small equipment.</li></ul><p><!-- REVIEW: facts — verify dates against the current Annex IV --></p><h2>What it means for you today</h2><ul><li>An R32 wall unit is a safe choice for 15 – 20 years: operation and service remain allowed, refrigerant stays available.</li><li>For an air-to-water heat pump consider an R290 monobloc: higher water temperature, no F-gases, simpler installation without opening the circuit.</li><li>For every unit we list refrigerant type, GWP and charge in kg — in the parameters and on the product page.</li></ul><p>The refrigerant is one reason why split systems may only be installed by a certified person: <a href="/en/installation">how installation works</a>.</p>',
      },
      de: {
        title: 'Welches Kältemittel ist das beste: R32 vs. R290 (und was aus R410A wurde)',
        slug: 'kaeltemittel-r32-vs-r290',
        excerpt:
          'GWP, Brennbarkeit, Effizienz und was die F-Gas-Verordnung 2024/573 für den Kauf von Klimaanlage und Wärmepumpe in den nächsten Jahren bedeutet.',
        metaTitle: 'Kältemittel R32 vs. R290 — GWP, Sicherheit, Zukunft nach der F-Gas-Verordnung',
        metaDescription:
          'R32 und R290 (Propan) in Klimaanlagen und Wärmepumpen im Vergleich: GWP, Brennbarkeit, Effizienz, Service und der Zeitplan der Verordnung (EU) 2024/573.',
        bodyHtml:
          '<!-- REVIEW: native check --><p>Das Kältemittel ist das Arbeitsmedium, das Wärme zwischen Innen- und Außengerät transportiert. Es bestimmt Effizienz, Sicherheitsanforderungen an die Montage und — seit der Verordnung (EU) 2024/573 — ob ein Gerät in einigen Jahren noch verkauft und gewartet werden darf.</p><h2>Warum R410A endete</h2><p>R410A hat ein Treibhauspotenzial (GWP) von 2 088. Seit 2025 verbietet die Verordnung das Inverkehrbringen kleiner Split-Klimaanlagen mit Kältemittel über GWP 750, neue R410A-Geräte gibt es also nicht mehr. Bestehende dürfen betrieben und gewartet werden, das Nachfüllen mit aufbereitetem Kältemittel wird aber immer teurer.</p><h2>R32 — der heutige Standard</h2><ul><li>GWP 675 — ein Drittel von R410A, bei gleicher Leistung 20 – 30 % weniger Füllmenge.</li><li>Schwer entflammbar (Klasse A2L): eine normale Wandgerätemontage bis 3 kg Füllung braucht keine Maßnahmen über EN 378 hinaus.</li><li>Einige Prozent effizienter als R410A; die meisten aktuellen Modelle von Daikin und Mitsubishi Electric in unserem Sortiment.</li></ul><h2>R290 (Propan) — das kommende Kältemittel</h2><ul><li>GWP 3 — praktisch keine Klimawirkung; nicht von den F-Gas-Beschränkungen erfasst.</li><li>Hochentzündlich (Klasse A3): Füllmengengrenzen je Raumvolumen und Sicherheitsabstände; daher heute vor allem in <em>Monoblock</em>-Wärmepumpen mit komplett außen liegendem Kreislauf und in mobilen Geräten mit kleiner Füllung.</li><li>Thermodynamisch hervorragend — R290-Wärmepumpen erreichen höhere Vorlauftemperaturen (bis 75 °C) und hohen SCOP.</li></ul><h2>Zeitplan der Verordnung 2024/573 (Auswahl)</h2><ul><li><strong>2025</strong>: Verbot neuer Split-Klimaanlagen bis 12 kW mit GWP ≥ 750 (Ende von R410A).</li><li><strong>2027</strong>: Verbot von Monoblock-Wärmepumpen und Klimaanlagen bis 12 kW mit F-Gasen GWP ≥ 150 (R32-Monoblock endet, R290 bleibt).</li><li><strong>2029</strong>: Ausweitung auf Splitsysteme bis 12 kW mit GWP ≥ 150 — für R32-Wandgeräte wird eine Ausnahme oder der Wechsel auf Alternativen (R454C, R290 mit Sicherheitsmaßnahmen) erwartet.</li><li><strong>2032/2035</strong>: weitere Stufen bis zum vollständigen Verbot von F-Gasen in Kleingeräten.</li></ul><p><!-- REVIEW: facts — Daten gegen aktuellen Anhang IV prüfen --></p><h2>Was das heute für Sie bedeutet</h2><ul><li>Ein R32-Wandgerät ist eine sichere Wahl für 15 – 20 Jahre: Betrieb und Service bleiben erlaubt, Kältemittel verfügbar.</li><li>Bei einer Luft-Wasser-Wärmepumpe lohnt ein R290-Monoblock: höhere Wassertemperatur, keine F-Gase, einfachere Montage ohne Eingriff in den Kreislauf.</li><li>Bei jedem Gerät nennen wir Kältemitteltyp, GWP und Füllmenge in kg — in den Parametern und auf der Produktseite.</li></ul><p>Das Kältemittel ist ein Grund, warum Splitgeräte nur zertifizierte Personen montieren dürfen: <a href="/de/montage">so läuft die Montage</a>.</p>',
      },
    },
    faq: [
      {
        question: {
          sk: 'Je R32 v byte nebezpečné?',
          en: 'Is R32 dangerous in a flat?',
          de: 'Ist R32 in der Wohnung gefährlich?',
          uk: 'Чи небезпечний R32 у квартирі?',
        },
        answer: {
          sk: 'Pri odbornej montáži nie. R32 sa vznieti len pri vysokej koncentrácii a silnom zdroji zapálenia; náplň nástennej jednotky (0,6 – 1,2 kg) je hlboko pod limitmi normy EN 378 pre bežné miestnosti.',
          en: 'Not with professional installation. R32 ignites only at high concentration with a strong ignition source; a wall unit charge (0.6 – 1.2 kg) is far below the EN 378 limits for ordinary rooms.',
          de: 'Bei fachgerechter Montage nicht. R32 entzündet sich nur bei hoher Konzentration und starker Zündquelle; die Füllung eines Wandgeräts (0,6 – 1,2 kg) liegt weit unter den Grenzen der EN 378 für normale Räume.',
          uk: 'За професійного монтажу — ні. R32 займається лише за високої концентрації і сильного джерела займання; заправка настінного блоку (0,6 – 1,2 кг) значно нижча за межі EN 378 для звичайних приміщень.',
        },
      },
      {
        question: {
          sk: 'Budem môcť po roku 2029 servisovať klimatizáciu s R32?',
          en: 'Will I be able to service an R32 unit after 2029?',
          de: 'Kann ich ein R32-Gerät nach 2029 noch warten lassen?',
          uk: 'Чи зможу я обслуговувати пристрій на R32 після 2029 року?',
        },
        answer: {
          sk: 'Áno. Zákazy sa týkajú uvádzania nových zariadení na trh, nie prevádzky ani servisu; doplňovanie R32 zostáva povolené.',
          en: 'Yes. The bans concern placing new equipment on the market, not operation or service; topping up R32 remains allowed.',
          de: 'Ja. Die Verbote betreffen das Inverkehrbringen neuer Geräte, nicht Betrieb oder Service; das Nachfüllen von R32 bleibt erlaubt.',
          uk: 'Так. Заборони стосуються виведення нового обладнання на ринок, а не експлуатації чи сервісу; дозаправлення R32 залишається дозволеним.',
        },
      },
    ],
  },
];
