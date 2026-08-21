/**
 * Supplementary paragraphs appended to the category intro / SEO block so every category reaches
 * the brief's length targets (intro 150–250 words, SEO block 400–700 words). Keyed by internal
 * category slug; SK primary, EN/DE translations (REVIEW: native check).
 */
import { categoryExtraUk } from './category-content-uk.js';

export interface CategoryExtra {
  introExtra: string;
  seoExtra: string;
}

/**
 * Slovak-only supplements: Slovak packs the same meaning into fewer words than EN/DE, so the SK
 * intro/SEO blocks get one more paragraph each to stay inside the brief's word targets.
 */
export const categoryContentExtraSk: Record<string, { intro: string; seo: string }> = {
  klimatizacie: {
    intro:
      '<p>Nakupujete s istotou: 14 dní na vrátenie, zákonná zodpovednosť za vady 24 mesiacov a servisná zóna, v ktorej sme do 48 hodín.</p>',
    seo: '<h2>Časté chyby pri kúpe</h2><p>Najčastejšie vidíme tri: výber podľa najnižšej ceny bez ohľadu na hlučnosť vonkajšej jednotky, predimenzovaný výkon „aby to určite stačilo“ a lacnú montáž bez vákuovania okruhu, ktorá zariadenie po pár rokoch zničí. Preto pri každom produkte uvádzame kompletné parametre a montáž ponúkame len s tlakovou skúškou a protokolom.</p>',
  },
  'nastenne-klimatizacie': {
    intro:
      '<p>Nie ste si istí výkonom? Zavolajte, alebo si nechajte model odporučiť kalkulačkou na hlavnej stránke — trvá to minútu.</p>',
    seo: '',
  },
  'mobilne-klimatizacie': {
    intro:
      '<p>Modely s funkciou odvlhčovania oceníte aj mimo horúčav — v pivničnom byte alebo pri sušení bielizne.</p>',
    seo: '',
  },
  'tepelne-cerpadla': {
    intro:
      '<p>Skladom máme najžiadanejšie výkony 6 – 10 kW; ostatné dodáme do dvoch týždňov. Termín montáže dohodneme po obhliadke, spravidla do troch týždňov.</p>',
    seo: '<h2>Životnosť a čo ovplyvňuje</h2><p>Kompresor je srdcom systému a jeho životnosť skracuje časté cyklovanie — dôsledok predimenzovania alebo chýbajúcej akumulačnej nádoby. Správne navrhnutý systém beží dlho a plynulo v nízkych otáčkach, má vyšší SCOP a vydrží 20 rokov. Ročný servis s kontrolou tesnosti a nastavenia je preto investíciou, nie nákladom.</p>',
  },
  'vetranie-rekuperacia': {
    intro:
      '<p>Rekuperáciu do rodinného domu navrhujeme spolu s klimatizáciou alebo tepelným čerpadlom, aby sa rozvody a technická miestnosť riešili naraz.</p>',
    seo: '<h2>Rekuperácia a dotácie</h2><p>Riadené vetranie so spätným získavaním tepla je oprávneným výdavkom v programe Obnov dom, ak je súčasťou komplexnej obnovy domu; samostatne dotované nie je. Pri novostavbách ho vyžaduje energetický štandard A0 prakticky vždy.</p>',
  },
  vykurovanie: {
    intro:
      '<p>Pri výbere pomôže jednoduché pravidlo: čím kratšie a nepravidelnejšie kúrite, tým viac sa oplatí lacný elektrický zdroj; pri celodennom kúrení vždy tepelné čerpadlo.</p>',
    seo: '<h2>Termostat a bezpečnostné prvky</h2><p>Kupujte len zariadenia s elektronickým termostatom, ochranou proti prehriatiu a detskou poistkou; pri infrapaneloch overte teplotu povrchu (do 90 °C pri modeloch určených do dosahu detí). Označenie CE a energetický štítok podľa nariadenia o miestnych ohrievačoch sú samozrejmosťou — pri každom produkte ich nájdete v dokumentoch.</p>',
  },
  'ohrievace-vody': {
    intro:
      '<p>Skladom sú aj malé beztlakové ohrievače 5 – 15 l pod umývadlo do kuchyne či garáže.</p>',
    seo: '<h2>Ohrev vody a fotovoltika</h2><p>Zásobníkový ohrievač alebo tepelné čerpadlo na ohrev vody je najjednoduchší spôsob, ako využiť prebytky z fotovoltiky: regulátor prebytkov alebo funkcia smart-grid presmeruje energiu do nádrže cez deň a večer máte teplú vodu „zadarmo“. Pri kúpe preto sledujte, či má zariadenie vstup pre externý signál.</p>',
  },
  prislusenstvo: {
    intro:
      '<p>Nie ste si istí, čo presne potrebujete? Napíšte model zariadenia a opíšte trasu — poradíme, čo objednať, aby montáž prebehla na jeden výjazd.</p>',
    seo: '<h2>Prečo neriešiť príslušenstvo „z hobbymarketu“</h2><p>Medené rúrky pre chladivo R32 musia byť odmastené a uzavreté, aby do okruhu neprenikla vlhkosť; bežné inštalatérske rúrky nie sú vhodné. Podobne konzoly bez antivibračných prvkov prenášajú hluk do stavby a lacné žľaby na slnku krehnú. Príslušenstvo v našej ponuke je overené na stovkách montáží — dodáme presne to, čo používajú naši technici.</p>',
  },
  sluzby: {
    intro:
      '<p>Súrny výjazd pri poruche riešime prednostne pre zákazníkov, ktorí u nás kúpili zariadenie alebo majú servisnú zmluvu.</p>',
    seo: '<h2>Servisná zmluva</h2><p>Pre firmy a bytové domy ponúkame ročnú servisnú zmluvu s pevným termínom prehliadok, prednostným výjazdom do 24 hodín a zľavou na náhradné diely. Zmluvu pripravíme podľa počtu jednotiek — napíšte nám na e-mail alebo cez formulár na stránke Kontakt.</p>',
  },
};

const categoryContentExtraBase: Record<string, Record<'sk' | 'en' | 'de', CategoryExtra>> = {
  klimatizacie: {
    sk: {
      introExtra:
        '<p>Skladom držíme najžiadanejšie výkony 2,5 a 3,5 kW; ostatné modely dodávame do 5 – 10 dní. Kúpiť môžete samotné zariadenie s certifikátom vlastného montážnika alebo kompletný balík s našou montážou, ktorej cenu vidíte hneď na karte produktu. Poradíme aj telefonicky — po-pi 8:00 – 17:00.</p>',
      seoExtra:
        '<h2>Čo je v cene a čo si priplatíte</h2><p>Cena zariadenia zahŕňa vnútornú aj vonkajšiu jednotku, diaľkový ovládač a dokumentáciu; recyklačný poplatok uvádzame osobitne. Základná montáž obsahuje konzolu, 3 m potrubia, odvod kondenzátu a uvedenie do prevádzky; príplatkové sú ďalšie metre potrubia (bežne 1 – 2 pri jednotke na opačnej strane steny), práca vo výške a čerpadlo kondenzátu, ak sa nedá viesť odvod samospádom. Všetko si vopred nakonfigurujete a objednáte s pevnou cenou.</p><h2>Prevádzka počas roka</h2><p>Chladenie nastavte na 24 – 26 °C — každý stupeň nižšie zvyšuje spotrebu o 5 – 7 % a väčší rozdiel oproti vonkajšej teplote zaťažuje organizmus. V režime kúrenia využívajte klimatizáciu do −5 až −10 °C ako hlavný zdroj a pod touto hranicou ako doplnok. Filtre čistite každé dva týždne v sezóne, servis objednajte raz ročne pred letom; obe veci sú podmienkou predĺženej záruky výrobcu a udržia spotrebu na hodnotách zo štítku.</p>',
    },
    en: {
      introExtra:
        "<p>We keep the most popular 2.5 and 3.5 kW sizes in stock; other models arrive in 5 – 10 days. You can buy the unit alone with your own installer's certificate, or a complete package with our installation, priced right on the product page. We also advise by phone — Mon – Fri 8:00 – 17:00.</p>",
      seoExtra:
        "<h2>What is included and what costs extra</h2><p>The unit price covers indoor and outdoor unit, remote control and documentation; the recycling fee is shown separately. Basic installation includes bracket, 3 m of piping, condensate drain and commissioning; extra metres of piping (usually 1 – 2 when the unit is on the other side of the wall), work at height and a condensate pump where gravity drainage is impossible are surcharges. You configure everything upfront and order at a fixed price.</p><h2>Operation through the year</h2><p>Set cooling to 24 – 26 °C — each degree lower raises consumption by 5 – 7 % and a bigger difference to the outside temperature strains the body. In heating mode use the unit as the main source down to −5 to −10 °C and as a supplement below. Clean the filters every two weeks in season and book service once a year before summer; both are conditions of the manufacturer's extended guarantee and keep consumption at label values.</p>",
    },
    de: {
      introExtra:
        '<p>Die gefragtesten Leistungen 2,5 und 3,5 kW haben wir auf Lager; andere Modelle liefern wir in 5 – 10 Tagen. Sie können das Gerät allein mit dem Zertifikat Ihres Installateurs kaufen oder das Komplettpaket mit unserer Montage, deren Preis direkt auf der Produktseite steht. Wir beraten auch telefonisch — Mo – Fr 8:00 – 17:00 Uhr.</p>',
      seoExtra:
        '<h2>Was im Preis ist und was extra kostet</h2><p>Der Gerätepreis umfasst Innen- und Außengerät, Fernbedienung und Dokumentation; der Recyclingbeitrag wird separat ausgewiesen. Die Basismontage enthält Konsole, 3 m Leitung, Kondensatablauf und Inbetriebnahme; Aufpreis kosten weitere Leitungsmeter (meist 1 – 2 bei Gerät auf der anderen Wandseite), Arbeiten in der Höhe und die Kondensatpumpe, wenn kein Ablauf mit Gefälle möglich ist. Alles konfigurieren Sie vorab und bestellen zum Festpreis.</p><h2>Betrieb übers Jahr</h2><p>Stellen Sie die Kühlung auf 24 – 26 °C — jedes Grad weniger erhöht den Verbrauch um 5 – 7 %, und ein größerer Unterschied zur Außentemperatur belastet den Körper. Im Heizbetrieb nutzen Sie das Gerät bis −5 bis −10 °C als Hauptquelle und darunter als Ergänzung. Filter alle zwei Wochen in der Saison reinigen, den Service einmal jährlich vor dem Sommer buchen; beides ist Bedingung der verlängerten Herstellergarantie und hält den Verbrauch auf Etikettwerten.</p>',
    },
  },
  'nastenne-klimatizacie': {
    sk: {
      introExtra:
        '<p>Zoznam filtrujte podľa výkonu, plochy miestnosti, hlučnosti alebo triedy účinnosti; každý model si môžete pridať do porovnania. Skladové zásoby aktualizujeme priebežne — pri modeloch na objednávku uvádzame reálnu dodaciu lehotu, nie „čoskoro“.</p>',
      seoExtra:
        '<h2>Umiestnenie vnútornej jednotky</h2><p>Jednotku montujte tak, aby prúd vzduchu nešiel priamo na posteľ či pracovné miesto, minimálne 15 cm od stropu a s voľným priestorom pred lamelami. Ideálna je stena kolmá na okno; nad dvere alebo do rohu jednotka patrí len výnimočne.</p>',
    },
    en: {
      introExtra:
        '<p>Filter the list by capacity, room area, noise or energy class; every model can be added to the comparison. Stock levels are updated continuously — for models to order we show the real lead time, not "soon".</p>',
      seoExtra:
        '<h2>Placing the indoor unit</h2><p>Mount the unit so the airflow does not hit the bed or workplace directly, at least 15 cm below the ceiling and with free space in front of the louvres. A wall perpendicular to the window is ideal; above a door or in a corner only exceptionally.</p>',
    },
    de: {
      introExtra:
        '<p>Filtern Sie die Liste nach Leistung, Raumfläche, Lautstärke oder Energieklasse; jedes Modell lässt sich zum Vergleich hinzufügen. Lagerbestände aktualisieren wir laufend — bei Bestellmodellen nennen wir die reale Lieferzeit, nicht „bald“.</p>',
      seoExtra:
        '<h2>Platzierung des Innengeräts</h2><p>Montieren Sie das Gerät so, dass der Luftstrom nicht direkt aufs Bett oder den Arbeitsplatz trifft, mindestens 15 cm unter der Decke und mit freiem Raum vor den Lamellen. Ideal ist eine Wand senkrecht zum Fenster; über der Tür oder in der Ecke nur ausnahmsweise.</p>',
    },
  },
  'mobilne-klimatizacie': {
    sk: {
      introExtra:
        '<p>Mobilné jednotky doručujeme kuriérom do dvoch pracovných dní; nepotrebujú montáž ani certifikát, stačí okno a zásuvka. Súčasťou balenia je tesniaca sada do okna, ktorá rozhoduje o skutočnom výkone — bez nej uniká chlad späť von.</p>',
      seoExtra:
        '<h2>Kúpiť, alebo rovno investovať do splitu</h2><p>Ak riešite jednu miestnosť na jedno-dve letá, mobilná jednotka je rozumná voľba. Ak však plánujete chladiť každý rok alebo viac izieb, rozdiel v účte za elektrinu (500 kWh vs. 250 kWh za sezónu) a v komforte hovorí za nástenný split — aj s montážou sa vráti za pár rokov a v prechodnom období ním navyše ušetríte na kúrení. Pri kúpe mobilnej jednotky teda počítajte s tým, že o pár rokov môže poslúžiť na chate alebo v garáži.</p>',
    },
    en: {
      introExtra:
        '<p>Portable units ship by courier within two business days; they need no installation or certificate, just a window and a socket. The box includes a window sealing kit, which decides the real output — without it the cold escapes back outside.</p>',
      seoExtra:
        '<h2>Buy, or invest straight in a split</h2><p>If you need one room cooled for one or two summers, a portable unit is a sensible choice. If you plan to cool every year or several rooms, the difference in electricity (500 kWh vs. 250 kWh per season) and comfort speaks for a wall split — even with installation it pays back in a few years and saves on heating in the shoulder seasons too. When buying a portable, expect it to move to the cottage or garage in a few years.</p>',
    },
    de: {
      introExtra:
        '<p>Mobile Geräte liefern wir per Kurier innerhalb von zwei Werktagen; sie brauchen weder Montage noch Zertifikat, nur Fenster und Steckdose. Im Karton liegt ein Fensterdichtset, das über die tatsächliche Leistung entscheidet — ohne entweicht die Kälte zurück nach draußen.</p>',
      seoExtra:
        '<h2>Kaufen oder gleich in ein Splitgerät investieren</h2><p>Geht es um einen Raum für ein bis zwei Sommer, ist das mobile Gerät vernünftig. Planen Sie aber jedes Jahr oder mehrere Zimmer zu kühlen, sprechen der Stromunterschied (500 kWh vs. 250 kWh pro Saison) und der Komfort für ein Wand-Splitgerät — auch mit Montage amortisiert es sich in wenigen Jahren und spart in der Übergangszeit zusätzlich Heizkosten. Beim Kauf eines mobilen Geräts rechnen Sie damit, dass es in einigen Jahren ins Ferienhaus oder die Garage wandert.</p>',
    },
  },
  'tepelne-cerpadla': {
    sk: {
      introExtra:
        '<p>Ku každému čerpadlu ponúkame kompletnú realizáciu na kľúč: obhliadku, hydraulický návrh, montáž, uvedenie do prevádzky, revíziu a podklady k dotácii. Zálohu na dotáciu nemusíte platiť — poukážku uplatníme priamo na faktúre.</p>',
      seoExtra:
        '<h2>Prečo nekupovať „len zariadenie“</h2><p>Účinnosť tepelného čerpadla určuje z polovice návrh a montáž: správne dimenzovaná akumulačná nádoba, hydraulické oddelenie, ekvitermná regulácia a nastavenie bivalentného bodu rozhodujú o tom, či reálny SCOP dosiahne katalógovú hodnotu. Preto pri každom modeli odporúčame balík s montážou od nás — cenu vidíte vopred a záruku riešite s jednou firmou.</p>',
    },
    en: {
      introExtra:
        '<p>For every heat pump we offer a complete turnkey job: site visit, hydraulic design, installation, commissioning, inspection report and subsidy paperwork. No subsidy advance is needed — the voucher is applied directly on the invoice.</p>',
      seoExtra:
        '<h2>Why not buy "just the unit"</h2><p>Half of a heat pump\'s efficiency comes from design and installation: a correctly sized buffer tank, hydraulic separation, weather-compensated control and the bivalent point decide whether the real SCOP reaches the catalogue value. That is why we recommend the package with our installation for every model — the price is known upfront and warranty is handled by one company.</p>',
    },
    de: {
      introExtra:
        '<p>Zu jeder Wärmepumpe bieten wir die schlüsselfertige Umsetzung: Ortstermin, hydraulische Planung, Montage, Inbetriebnahme, Prüfbericht und Förderunterlagen. Ein Fördervorschuss ist nicht nötig — den Gutschein verrechnen wir direkt auf der Rechnung.</p>',
      seoExtra:
        '<h2>Warum nicht „nur das Gerät“ kaufen</h2><p>Die halbe Effizienz einer Wärmepumpe steckt in Planung und Montage: richtig dimensionierter Pufferspeicher, hydraulische Trennung, witterungsgeführte Regelung und Bivalenzpunkt entscheiden, ob der reale SCOP den Katalogwert erreicht. Deshalb empfehlen wir bei jedem Modell das Paket mit unserer Montage — der Preis steht vorab fest, und die Garantie läuft über einen Betrieb.</p>',
    },
  },
  'vetranie-rekuperacia': {
    sk: {
      introExtra:
        '<p>Rekuperáciu si často všimnete až v zime, keď sa okná neroshujú a v spálni ráno nebolí hlava. Návrh centrálneho systému robíme z pôdorysu zdarma; decentrálne jednotky dodáme s montážnou sadou a nastavíme do páru tak, aby jedna nasávala a druhá odvádzala.</p>',
      seoExtra:
        '<h2>Rekuperácia v byte</h2><p>Do bytu odporúčame dve až štyri decentrálne jednotky (spálne + obývačka), prípadne kompaktnú centrálnu jednotku do podhľadu chodby s krátkymi rozvodmi. Do kúpeľne a kuchyne stačí odvod, prívod ide do obytných miestností. Pri paneláku s vysokou vlhkosťou riešte najprv vetranie, až potom klimatizáciu — vlhký vzduch sa chladí ťažšie.</p><h2>Čo ovplyvňuje účinnosť</h2><p>Krátke, tesné a izolované rozvody, čisté filtre a správne nastavený pomer prívodu a odvodu. Predimenzované jednotky bežia na najnižší stupeň, kde je účinnosť výmenníka najvyššia a hluk najnižší.</p>',
    },
    en: {
      introExtra:
        '<p>You often notice heat recovery only in winter, when windows stop fogging and mornings in the bedroom come without a headache. We design central systems from your floor plan free of charge; decentralised units ship with a mounting kit and are paired so one supplies while the other extracts.</p>',
      seoExtra:
        '<h2>Heat recovery in a flat</h2><p>For a flat we recommend two to four decentralised units (bedrooms + living room), or a compact central unit in the hallway ceiling with short ducts. Bathroom and kitchen only need extraction, supply goes to living rooms. In a damp panel-building flat solve ventilation first, then air conditioning — humid air is harder to cool.</p><h2>What affects efficiency</h2><p>Short, tight and insulated ducts, clean filters and a correctly balanced supply/extract ratio. Generously sized units run on the lowest speed, where exchanger efficiency is highest and noise lowest.</p>',
    },
    de: {
      introExtra:
        '<p>Die Wärmerückgewinnung bemerken Sie oft erst im Winter, wenn die Fenster nicht mehr beschlagen und der Morgen im Schlafzimmer ohne Kopfschmerzen beginnt. Zentrale Systeme planen wir aus dem Grundriss kostenlos; dezentrale Geräte liefern wir mit Montageset und stellen sie paarweise so ein, dass eines zuführt und das andere absaugt.</p>',
      seoExtra:
        '<h2>Wärmerückgewinnung in der Wohnung</h2><p>Für eine Wohnung empfehlen wir zwei bis vier dezentrale Geräte (Schlafzimmer + Wohnzimmer) oder ein kompaktes zentrales Gerät in der Flurdecke mit kurzen Kanälen. Bad und Küche brauchen nur Abluft, Zuluft geht in die Wohnräume. In einer feuchten Plattenbauwohnung erst lüften, dann klimatisieren — feuchte Luft kühlt sich schwerer.</p><h2>Was die Effizienz beeinflusst</h2><p>Kurze, dichte und gedämmte Kanäle, saubere Filter und ein richtig abgeglichenes Zu-/Abluftverhältnis. Großzügig ausgelegte Geräte laufen in der niedrigsten Stufe, wo der Wirkungsgrad des Tauschers am höchsten und die Lautstärke am niedrigsten ist.</p>',
    },
  },
  vykurovanie: {
    sk: {
      introExtra:
        '<p>Všetky zariadenia doručíme kuriérom do dvoch pracovných dní; infrapanely a konvektory namontujete sami podľa návodu alebo objednáte montáž elektrikárom. Ak hľadáte hlavný zdroj tepla pre celý dom, pozrite si tepelné čerpadlá — poradíme, čo sa oplatí.</p>',
      seoExtra:
        '<h2>Kombinácia s tepelným čerpadlom alebo klimatizáciou</h2><p>Elektrické zdroje sú ideálnym doplnkom: v kúpeľni pri rannom sprchovaní, v hosťovskej izbe alebo ako záloha pre dni, keď tepelné čerpadlo pri −20 °C beží na hranici výkonu. Panel s termostatom sa zapne len na chvíľu a spotreba zostáva zanedbateľná — nevýhoda vysokej ceny elektriny sa prejaví až pri celodennom kúrení.</p>',
    },
    en: {
      introExtra:
        '<p>All units ship by courier within two business days; you can mount panels and convectors yourself per the manual or book an electrician. If you are looking for the main heat source for a whole house, see heat pumps — we advise what pays off.</p>',
      seoExtra:
        '<h2>Combining with a heat pump or air conditioner</h2><p>Electric sources are ideal supplements: in the bathroom for the morning shower, in a guest room, or as backup on days when a heat pump at −20 °C runs at its limit. A panel with thermostat switches on only briefly and consumption stays negligible — the disadvantage of expensive electricity shows only with all-day heating.</p>',
    },
    de: {
      introExtra:
        '<p>Alle Geräte liefern wir per Kurier innerhalb von zwei Werktagen; Paneele und Konvektoren montieren Sie selbst nach Anleitung oder buchen einen Elektriker. Suchen Sie die Hauptwärmequelle fürs ganze Haus, sehen Sie sich Wärmepumpen an — wir beraten, was sich lohnt.</p>',
      seoExtra:
        '<h2>Kombination mit Wärmepumpe oder Klimaanlage</h2><p>Elektrische Quellen sind ideale Ergänzungen: im Bad beim morgendlichen Duschen, im Gästezimmer oder als Reserve an Tagen, an denen die Wärmepumpe bei −20 °C an ihrer Grenze läuft. Ein Paneel mit Thermostat schaltet sich nur kurz ein, der Verbrauch bleibt vernachlässigbar — der Nachteil teuren Stroms zeigt sich erst beim ganztägigen Heizen.</p>',
    },
  },
  'ohrievace-vody': {
    sk: {
      introExtra:
        '<p>Zásobníkové ohrievače do 120 l a prietokové ohrievače máme skladom; tepelné čerpadlá na ohrev vody dodávame do týždňa. Pri každom modeli nájdete rozmery a spôsob montáže (zvislá, vodorovná, pod umývadlo), aby ste vedeli, či sa zmestí na miesto starého bojlera.</p>',
      seoExtra:
        '<h2>Montáž a bezpečnosť</h2><p>Zásobníkový ohrievač musí mať poistný ventil a pri objeme nad 80 l odporúčame expanznú nádobu; pripája sa cez uzáver a odvod z poistného ventilu do odpadu. Elektrické pripojenie ohrievača nad 2 kW patrí na samostatný okruh. Výmenu starého bojlera vrátane likvidácie zabezpečíme za pevnú cenu; pri tepelnom čerpadle na ohrev vody navyše vyriešime prívod a odvod vzduchu.</p>',
    },
    en: {
      introExtra:
        '<p>Storage heaters up to 120 l and instantaneous heaters are in stock; hot-water heat pumps arrive within a week. Every model lists dimensions and mounting type (vertical, horizontal, under-sink) so you know whether it fits where the old boiler was.</p>',
      seoExtra:
        '<h2>Installation and safety</h2><p>A storage heater must have a safety valve and above 80 l we recommend an expansion vessel; it connects through a shut-off and the safety valve drains to waste. A heater above 2 kW belongs on its own circuit. We replace old boilers including disposal at a fixed price; for a hot-water heat pump we also arrange the air supply and exhaust.</p>',
    },
    de: {
      introExtra:
        '<p>Speicher bis 120 l und Durchlauferhitzer sind auf Lager; Warmwasser-Wärmepumpen liefern wir innerhalb einer Woche. Bei jedem Modell stehen Maße und Montageart (senkrecht, waagerecht, Untertisch), damit Sie wissen, ob es an den Platz des alten Boilers passt.</p>',
      seoExtra:
        '<h2>Montage und Sicherheit</h2><p>Ein Speicher braucht ein Sicherheitsventil, ab 80 l empfehlen wir ein Ausdehnungsgefäß; angeschlossen wird über eine Absperrung, das Sicherheitsventil entwässert in den Abfluss. Ein Erhitzer über 2 kW gehört auf einen eigenen Stromkreis. Den Austausch alter Boiler inklusive Entsorgung übernehmen wir zum Festpreis; bei der Warmwasser-Wärmepumpe lösen wir zusätzlich Zu- und Abluft.</p>',
    },
  },
  prislusenstvo: {
    sk: {
      introExtra:
        '<p>Bežné položky — konzoly, potrubné sady 3 – 15 m, žľaby, filtre a čerpadlá kondenzátu — držíme skladom a posielame kuriérom do dvoch pracovných dní. Náhradné diely k zariadeniam Daikin a Mitsubishi Electric objednávame priamo od výrobcu; napíšte nám typové označenie jednotky a pripravíme ponuku.</p>',
      seoExtra:
        '<h2>Ako vybrať konzolu a potrubie</h2><p>Nosnosť konzoly voľte s rezervou aspoň 50 % nad hmotnosťou jednotky (pri tepelnom čerpadle radšej podstavec na zem s gumovými podložkami). Priemer medených rúrok predpisuje výrobca pre každý výkon (najčastejšie 1/4" + 3/8" do 3,5 kW, 1/4" + 1/2" nad 5 kW) — pri každej potrubnej sade uvádzame, ku ktorým modelom sa hodí. Izolácia s hrúbkou 9 mm je štandard, do exteriéru na slnku odporúčame UV-odolný obal alebo hliníkový žľab.</p><h2>Náhradné diely a dostupnosť</h2><p>Diaľkové ovládače, filtre, ventilátory a riadiace dosky k modelom predávaných značiek dodávame spravidla do 5 – 10 pracovných dní; pri zariadeniach kúpených u nás v záruke ich vybavujeme v rámci reklamácie bezplatne. Staršie rady overíme podľa výrobného čísla.</p>',
    },
    en: {
      introExtra:
        '<p>Common items — brackets, 3 – 15 m pipe kits, trunking, filters and condensate pumps — are in stock and ship by courier within two business days. Spare parts for Daikin and Mitsubishi Electric units are ordered directly from the manufacturer; send us the unit model code and we prepare a quote.</p>',
      seoExtra:
        '<h2>Choosing a bracket and piping</h2><p>Choose the bracket load rating with at least 50 % reserve over the unit weight (for a heat pump prefer a ground stand with rubber pads). The copper pipe diameters are prescribed by the manufacturer per capacity (typically 1/4" + 3/8" up to 3.5 kW, 1/4" + 1/2" above 5 kW) — every pipe kit lists the models it fits. 9 mm insulation is standard; outdoors in the sun we recommend a UV-resistant jacket or aluminium trunking.</p><h2>Spare parts and availability</h2><p>Remotes, filters, fans and control boards for the brands we sell usually arrive within 5 – 10 business days; for units bought from us under warranty we handle them free within the claim. Older ranges are checked by serial number.</p>',
    },
    de: {
      introExtra:
        '<p>Gängige Artikel — Konsolen, Leitungssets 3 – 15 m, Kanäle, Filter und Kondensatpumpen — haben wir auf Lager und versenden per Kurier innerhalb von zwei Werktagen. Ersatzteile für Geräte von Daikin und Mitsubishi Electric bestellen wir direkt beim Hersteller; schicken Sie uns die Typenbezeichnung, wir erstellen ein Angebot.</p>',
      seoExtra:
        '<h2>Konsole und Leitung wählen</h2><p>Die Tragfähigkeit der Konsole mit mindestens 50 % Reserve über dem Gerätegewicht wählen (bei Wärmepumpen besser Bodenständer mit Gummipuffern). Die Durchmesser der Kupferrohre schreibt der Hersteller je Leistung vor (meist 1/4" + 3/8" bis 3,5 kW, 1/4" + 1/2" über 5 kW) — bei jedem Leitungsset stehen die passenden Modelle. 9 mm Isolierung ist Standard; im Freien in der Sonne empfehlen wir UV-beständige Ummantelung oder Aluminiumkanal.</p><h2>Ersatzteile und Verfügbarkeit</h2><p>Fernbedienungen, Filter, Lüfter und Steuerplatinen der von uns geführten Marken kommen meist in 5 – 10 Werktagen; bei uns gekaufte Geräte in der Garantie erledigen wir kostenlos im Rahmen der Reklamation. Ältere Baureihen prüfen wir anhand der Seriennummer.</p>',
    },
  },
  sluzby: {
    sk: {
      introExtra:
        '<p>Služby objednávate rovnako ako tovar — do košíka a do pokladne; platba je možná kartou, prevodom alebo až po vykonaní práce pri servisných výjazdoch. Po objednaní vás kontaktuje dispečer, doladí rozsah a termín, technik príde v dohodnutom dvojhodinovom okne.</p>',
      seoExtra:
        '<h2>Záruka na montáž</h2><p>Na montážne práce poskytujeme záruku 24 mesiacov nad rámec záruky výrobcu na zariadenie; netesnosť spoja, hluk z uchytenia alebo nesprávny spád kondenzátu opravíme bezplatne. Ku každej montáži vystavíme protokol o uvedení do prevádzky s nameranými tlakmi a teplotami — potrebný je pri registrácii predĺženej záruky.</p><h2>Orientačný cenník</h2><ul><li>základná montáž nástennej split klimatizácie: 320 € práca + 95 € materiál,</li><li>každý ďalší meter potrubia: 25 € práca + 15 € materiál,</li><li>práca vo výške od 3. poschodia: 90 €, čerpadlo kondenzátu vrátane montáže: 120 €,</li><li>ročný servis klimatizácie: od 60 € za jednotku, chemické čistenie: od 90 €,</li><li>montáž tepelného čerpadla: podľa návrhu, spravidla 1 500 – 3 000 € vrátane hydrauliky a elektro.</li></ul><p><!-- REVIEW: facts — ceny sú orientačné, riadia sa cenníkom v administrácii --></p>',
    },
    en: {
      introExtra:
        '<p>You order services like goods — to the cart and checkout; pay by card, transfer, or after the work for service visits. After ordering our dispatcher calls to fine-tune scope and date; the technician arrives within an agreed two-hour window.</p>',
      seoExtra:
        "<h2>Installation warranty</h2><p>We give a 24-month warranty on installation work on top of the manufacturer's equipment guarantee; a leaking joint, mounting noise or wrong condensate slope is fixed free. Every installation gets a commissioning report with measured pressures and temperatures — required when registering the extended guarantee.</p><h2>Indicative price list</h2><ul><li>basic wall split installation: 320 € labour + 95 € materials,</li><li>each extra metre of piping: 25 € labour + 15 € materials,</li><li>work at height from the 3rd floor: 90 €, condensate pump installed: 120 €,</li><li>annual air-conditioner service: from 60 € per unit, chemical cleaning: from 90 €,</li><li>heat pump installation: per design, usually 1,500 – 3,000 € including hydraulics and electrics.</li></ul><p><!-- REVIEW: facts — indicative, governed by the tariff in the admin --></p>",
    },
    de: {
      introExtra:
        '<p>Leistungen bestellen Sie wie Waren — in den Warenkorb und zur Kasse; Zahlung per Karte, Überweisung oder bei Serviceeinsätzen nach der Arbeit. Nach der Bestellung meldet sich unser Disponent, klärt Umfang und Termin; der Techniker kommt im vereinbarten Zwei-Stunden-Fenster.</p>',
      seoExtra:
        '<h2>Garantie auf die Montage</h2><p>Auf Montagearbeiten geben wir 24 Monate Garantie zusätzlich zur Herstellergarantie auf das Gerät; undichte Verbindung, Geräusche der Befestigung oder falsches Kondensatgefälle beheben wir kostenlos. Zu jeder Montage erstellen wir ein Inbetriebnahmeprotokoll mit gemessenen Drücken und Temperaturen — nötig für die Registrierung der verlängerten Garantie.</p><h2>Orientierungspreise</h2><ul><li>Basismontage Wand-Splitgerät: 320 € Arbeit + 95 € Material,</li><li>jeder weitere Leitungsmeter: 25 € Arbeit + 15 € Material,</li><li>Arbeiten in der Höhe ab 3. Stock: 90 €, Kondensatpumpe montiert: 120 €,</li><li>Jahresservice Klimaanlage: ab 60 € pro Gerät, chemische Reinigung: ab 90 €,</li><li>Montage Wärmepumpe: nach Planung, meist 1 500 – 3 000 € inklusive Hydraulik und Elektrik.</li></ul><p><!-- REVIEW: facts — Richtwerte, maßgeblich ist der Tarif in der Verwaltung --></p>',
    },
  },
};

/** SK/EN/DE above; Ukrainian supplements live in category-content-uk.ts and are merged here. */
export const categoryContentExtra: Record<
  string,
  Record<'sk' | 'en' | 'de' | 'uk', CategoryExtra>
> = Object.fromEntries(
  Object.entries(categoryContentExtraBase).map(([slug, byLocale]) => [
    slug,
    { ...byLocale, uk: categoryExtraUk[slug] ?? byLocale.en },
  ]),
);
