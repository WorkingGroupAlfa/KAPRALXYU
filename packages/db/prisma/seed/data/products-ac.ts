import type { SeedProduct } from '../types.js';
import { splitAc } from './product-factory.js';

/** Wall-mounted split systems. Values: see NOTE in product-factory.ts. */
export const acProducts: SeedProduct[] = [
  splitAc({
    sku: 'DAI-FTXF25E',
    brandSlug: 'daikin',
    indoorModel: 'FTXF25E',
    outdoorModel: 'RXF25E',
    coolingKw: 2.5,
    coolingRangeKw: [1.3, 3.0],
    heatingKw: 2.8,
    heatingRangeKw: [1.3, 4.0],
    areaM2: [15, 25],
    classCooling: 'APP',
    classHeating: 'AP',
    seer: 6.9,
    scop: 4.2,
    annualCoolingKwh: 127,
    annualHeatingKwh: 800,
    noiseIndoorDb: [20, 39],
    noiseOutdoorDb: 46,
    refrigerantChargeKg: 0.55,
    operatingTemp: [-15, 46],
    maxPipeLengthM: 20,
    maxHeightDiffM: 12,
    indoorMm: [286, 770, 225],
    indoorKg: 8.5,
    outdoorMm: [550, 765, 285],
    outdoorKg: 26,
    hasWifi: true,
    wifiNote: {
      sk: 'Áno, vstavaný modul (aplikácia Onecta)',
      en: 'Yes, built-in (Onecta app)',
      uk: 'Так, вбудований модуль (застосунок Onecta)',
      de: 'Ja, integriert (Onecta-App)',
    },
    priceCents: 89900,
    costCents: 61000,
    stock: { onHand: 11, reorderPoint: 3, leadTimeDays: 2 },
    translations: {
      sk: {
        name: 'Daikin Sensira+ FTXF25E 2,5 kW',
        slug: 'daikin-sensira-plus-ftxf25e-2-5-kw',
        shortDescription:
          'Tichá nástenná klimatizácia 2,5 kW pre spálňu alebo detskú izbu do 25 m². Wifi v základe, chladenie aj kúrenie do −15 °C.',
        descriptionHtml:
          '<p>Sensira+ je vstupná rada Daikin, ktorá si zachováva to podstatné: tichý chod už od 20 dB, presnú inverterovú reguláciu a účinnosť A++ v chladení. Model FTXF25E s výkonom 2,5 kW je určený pre miestnosti 15–25 m², typicky spálňu, pracovňu alebo detskú izbu.</p><p>Vnútorná jednotka má hĺbku len 225 mm a vstavaný wifi modul, takže ju ovládate cez aplikáciu Onecta bez dokupovania príslušenstva. Vonkajšia jednotka RXF25E pracuje v režime kúrenia až do −15 °C — klimatizácia tak slúži aj ako doplnkové kúrenie v prechodnom období.</p>',
        metaTitle: 'Daikin Sensira+ FTXF25E 2,5 kW — nástenná klimatizácia',
        metaDescription:
          'Daikin Sensira+ FTXF25E 2,5 kW pre 15–25 m². A++/A+, 20 dB, wifi v základe, R32. Skladom, cena s montážou, certifikovaná montáž.',
        uspBullets: [
          'Pre miestnosti 15–25 m²',
          'Hlučnosť už od 20 dB — vhodná do spálne',
          'Wifi vstavané, aplikácia Onecta',
          'Kúri do −15 °C vonkajšej teploty',
        ],
      },
      en: {
        name: 'Daikin Sensira+ FTXF25E 2.5 kW',
        slug: 'daikin-sensira-plus-ftxf25e-2-5-kw',
        shortDescription:
          "Quiet 2.5 kW wall-mounted unit for a bedroom or child's room up to 25 m². Wifi included, cooling and heating down to −15 °C.",
        descriptionHtml:
          "<p>Sensira+ is Daikin's entry range and keeps what matters: quiet operation from 20 dB, precise inverter control and A++ cooling efficiency. The 2.5 kW FTXF25E is designed for rooms of 15–25 m² — typically a bedroom, study or child's room.</p><p>The indoor unit is only 225 mm deep and has a built-in wifi module, so you control it through the Onecta app without buying extra accessories. The RXF25E outdoor unit heats down to −15 °C, making the unit useful as supplementary heating in spring and autumn.</p>",
        metaTitle: 'Daikin Sensira+ FTXF25E 2.5 kW — wall-mounted air conditioner',
        metaDescription:
          'Daikin Sensira+ FTXF25E 2.5 kW for 15–25 m². A++/A+, 20 dB, wifi included, R32. In stock, price with installation, certified installers.',
        uspBullets: [
          'For rooms of 15–25 m²',
          'From 20 dB — suitable for bedrooms',
          'Built-in wifi, Onecta app',
          'Heats down to −15 °C outdoors',
        ],
      },
      de: {
        name: 'Daikin Sensira+ FTXF25E 2,5 kW',
        slug: 'daikin-sensira-plus-ftxf25e-2-5-kw',
        shortDescription:
          'Leises Wandgerät mit 2,5 kW für Schlaf- oder Kinderzimmer bis 25 m². WLAN inklusive, Kühlen und Heizen bis −15 °C.',
        descriptionHtml:
          '<p>Sensira+ ist die Einstiegsreihe von Daikin und behält das Wesentliche: leisen Betrieb ab 20 dB, präzise Inverterregelung und Kühleffizienz A++. Das Modell FTXF25E mit 2,5 kW ist für Räume von 15–25 m² ausgelegt — typischerweise Schlafzimmer, Arbeitszimmer oder Kinderzimmer.</p><p>Das Innengerät ist nur 225 mm tief und hat ein integriertes WLAN-Modul; Sie steuern es über die Onecta-App ohne zusätzliches Zubehör. Das Außengerät RXF25E heizt bis −15 °C und dient so in der Übergangszeit als Zusatzheizung.</p>',
        metaTitle: 'Daikin Sensira+ FTXF25E 2,5 kW — Wand-Klimagerät',
        metaDescription:
          'Daikin Sensira+ FTXF25E 2,5 kW für 15–25 m². A++/A+, 20 dB, WLAN inklusive, R32. Auf Lager, Preis mit Montage, zertifizierte Monteure.',
        uspBullets: [
          'Für Räume von 15–25 m²',
          'Ab 20 dB — schlafzimmertauglich',
          'WLAN integriert, Onecta-App',
          'Heizt bis −15 °C Außentemperatur',
        ],
      },
    },
  }),

  splitAc({
    sku: 'DAI-FTXF35E',
    brandSlug: 'daikin',
    indoorModel: 'FTXF35E',
    outdoorModel: 'RXF35E',
    coolingKw: 3.5,
    coolingRangeKw: [1.3, 4.0],
    heatingKw: 4.0,
    heatingRangeKw: [1.3, 5.2],
    areaM2: [25, 35],
    classCooling: 'APPP',
    classHeating: 'APP',
    seer: 8.5,
    scop: 4.6,
    annualCoolingKwh: 144,
    annualHeatingKwh: 1035,
    noiseIndoorDb: [19, 41],
    noiseOutdoorDb: 49,
    refrigerantChargeKg: 0.9,
    operatingTemp: [-15, 43],
    maxPipeLengthM: 20,
    maxHeightDiffM: 12,
    indoorMm: [286, 770, 225],
    indoorKg: 8.5,
    outdoorMm: [550, 765, 285],
    outdoorKg: 32,
    hasWifi: true,
    wifiNote: {
      sk: 'Áno, vstavaný modul (aplikácia Onecta)',
      en: 'Yes, built-in (Onecta app)',
      uk: 'Так, вбудований модуль (застосунок Onecta)',
      de: 'Ja, integriert (Onecta-App)',
    },
    priceCents: 104900,
    compareAtPriceCents: 114900,
    costCents: 72000,
    stock: { onHand: 8, reorderPoint: 3, leadTimeDays: 2 },
    isFeatured: true,
    translations: {
      sk: {
        name: 'Daikin Sensira+ FTXF35E 3,5 kW',
        slug: 'daikin-sensira-plus-ftxf35e-3-5-kw',
        shortDescription:
          'Najpredávanejší výkon 3,5 kW pre obývačku 25–35 m². A+++ v chladení, 19 dB, wifi v základe, R32.',
        descriptionHtml:
          '<p>FTXF35E je model, ktorý odporúčame najčastejšie: 3,5 kW pokryje bežnú obývačku alebo spálňu s kuchynským kútom do 35 m². V chladení dosahuje triedu A+++ (SEER 8,5), v kúrení A++ (SCOP 4,6) — z jednej kilowatthodiny elektriny získate 4,6 kWh tepla.</p><p>Najnižšia hlučnosť vnútornej jednotky je 19 dB, čo je pod úrovňou šepotu. Wifi modul je vstavaný, ovládanie cez aplikáciu Onecta funguje aj mimo domu. Zariadenie je predplnené chladivom R32 (0,9 kg, GWP 675) a smie ho inštalovať len certifikovaná firma; pri objednávke si vyberiete montáž od nás alebo zadáte certifikát vlastného technika.</p>',
        metaTitle: 'Daikin Sensira+ FTXF35E 3,5 kW — nástenná klimatizácia',
        metaDescription:
          'Daikin Sensira+ FTXF35E 3,5 kW pre 25–35 m². A+++/A++, SEER 8,5, 19 dB, wifi, R32. Skladom 8 ks, cena s montážou od 1 464 €.',
        uspBullets: [
          'Pre miestnosti 25–35 m²',
          'A+++ v chladení, SEER 8,5',
          'Hlučnosť už od 19 dB',
          'Wifi vstavané, aplikácia Onecta',
        ],
      },
      en: {
        name: 'Daikin Sensira+ FTXF35E 3.5 kW',
        slug: 'daikin-sensira-plus-ftxf35e-3-5-kw',
        shortDescription:
          'Best-selling 3.5 kW capacity for a 25–35 m² living room. A+++ cooling, 19 dB, wifi included, R32.',
        descriptionHtml:
          "<p>The FTXF35E is the model we recommend most often: 3.5 kW covers a typical living room or a bedroom with kitchenette up to 35 m². It reaches class A+++ in cooling (SEER 8.5) and A++ in heating (SCOP 4.6) — one kilowatt-hour of electricity yields 4.6 kWh of heat.</p><p>The lowest indoor sound level is 19 dB, below a whisper. Wifi is built in and the Onecta app works away from home too. The unit is pre-charged with R32 (0.9 kg, GWP 675) and may only be installed by a certified company; at checkout you choose our installation or enter your own technician's certificate.</p>",
        metaTitle: 'Daikin Sensira+ FTXF35E 3.5 kW — wall-mounted air conditioner',
        metaDescription:
          'Daikin Sensira+ FTXF35E 3.5 kW for 25–35 m². A+++/A++, SEER 8.5, 19 dB, wifi, R32. 8 in stock, price with installation from €1,464.',
        uspBullets: [
          'For rooms of 25–35 m²',
          'A+++ cooling, SEER 8.5',
          'From 19 dB',
          'Built-in wifi, Onecta app',
        ],
      },
      de: {
        name: 'Daikin Sensira+ FTXF35E 3,5 kW',
        slug: 'daikin-sensira-plus-ftxf35e-3-5-kw',
        shortDescription:
          'Meistverkaufte Leistung 3,5 kW für Wohnzimmer mit 25–35 m². A+++ beim Kühlen, 19 dB, WLAN inklusive, R32.',
        descriptionHtml:
          '<p>Das FTXF35E ist das Modell, das wir am häufigsten empfehlen: 3,5 kW decken ein übliches Wohnzimmer oder ein Schlafzimmer mit Kochnische bis 35 m² ab. Beim Kühlen erreicht es Klasse A+++ (SEER 8,5), beim Heizen A++ (SCOP 4,6) — aus einer Kilowattstunde Strom werden 4,6 kWh Wärme.</p><p>Der niedrigste Schallpegel des Innengeräts liegt bei 19 dB, unterhalb eines Flüsterns. WLAN ist integriert, die Onecta-App funktioniert auch von unterwegs. Das Gerät ist mit R32 vorbefüllt (0,9 kg, GWP 675) und darf nur von einem zertifizierten Betrieb installiert werden; bei der Bestellung wählen Sie unsere Montage oder geben das Zertifikat Ihres Technikers an.</p>',
        metaTitle: 'Daikin Sensira+ FTXF35E 3,5 kW — Wand-Klimagerät',
        metaDescription:
          'Daikin Sensira+ FTXF35E 3,5 kW für 25–35 m². A+++/A++, SEER 8,5, 19 dB, WLAN, R32. 8 Stück auf Lager, Preis mit Montage ab 1.464 €.',
        uspBullets: [
          'Für Räume von 25–35 m²',
          'A+++ beim Kühlen, SEER 8,5',
          'Ab 19 dB',
          'WLAN integriert, Onecta-App',
        ],
      },
    },
  }),

  splitAc({
    sku: 'DAI-FTXF50E',
    brandSlug: 'daikin',
    indoorModel: 'FTXF50E',
    outdoorModel: 'RXF50E',
    coolingKw: 5.0,
    coolingRangeKw: [1.7, 5.3],
    heatingKw: 5.8,
    heatingRangeKw: [1.7, 6.0],
    areaM2: [40, 50],
    classCooling: 'APP',
    classHeating: 'AP',
    seer: 7.0,
    scop: 4.1,
    annualCoolingKwh: 250,
    annualHeatingKwh: 1500,
    noiseIndoorDb: [26, 45],
    noiseOutdoorDb: 50,
    refrigerantChargeKg: 1.15,
    operatingTemp: [-15, 46],
    maxPipeLengthM: 30,
    maxHeightDiffM: 20,
    indoorMm: [295, 990, 263],
    indoorKg: 13.5,
    outdoorMm: [734, 870, 373],
    outdoorKg: 47,
    hasWifi: true,
    wifiNote: {
      sk: 'Áno, vstavaný modul (aplikácia Onecta)',
      en: 'Yes, built-in (Onecta app)',
      uk: 'Так, вбудований модуль (застосунок Onecta)',
      de: 'Ja, integriert (Onecta-App)',
    },
    priceCents: 144900,
    costCents: 99000,
    stock: { onHand: 0, reorderPoint: 2, leadTimeDays: 12 },
    translations: {
      sk: {
        name: 'Daikin Sensira+ FTXF50E 5,0 kW',
        slug: 'daikin-sensira-plus-ftxf50e-5-kw',
        shortDescription:
          'Výkon 5,0 kW pre otvorený priestor 40–50 m² — obývačka s kuchyňou alebo kancelária. Kúri do −15 °C.',
        descriptionHtml:
          '<p>Najsilnejší model rady Sensira+ pre jednu miestnosť. 5,0 kW chladiaceho výkonu stačí na otvorenú obývačku s kuchyňou, väčšiu kanceláriu alebo malú prevádzku do 50 m². Vnútorná jednotka je širšia (990 mm), aby vzduch rozvádzala rovnomerne aj v dlhších miestnostiach.</p><p>Vonkajšia jednotka RXF50E umožňuje potrubie do 30 m a prevýšenie 20 m, takže ju možno umiestniť aj na strechu alebo vzdialenejšiu fasádu. Model je na objednávku s dodaním do 10–14 dní.</p>',
        metaTitle: 'Daikin Sensira+ FTXF50E 5,0 kW — nástenná klimatizácia',
        metaDescription:
          'Daikin Sensira+ FTXF50E 5 kW pre 40–50 m². A++/A+, 26 dB, wifi, R32, potrubie do 30 m. Na objednávku 10–14 dní, cena s montážou.',
        uspBullets: [
          'Pre priestory 40–50 m²',
          'Potrubie do 30 m, prevýšenie 20 m',
          'Wifi vstavané, aplikácia Onecta',
          'Kúri do −15 °C vonkajšej teploty',
        ],
      },
      en: {
        name: 'Daikin Sensira+ FTXF50E 5.0 kW',
        slug: 'daikin-sensira-plus-ftxf50e-5-kw',
        shortDescription:
          '5.0 kW for an open-plan 40–50 m² space — living room with kitchen or an office. Heats down to −15 °C.',
        descriptionHtml:
          '<p>The most powerful single-room model in the Sensira+ range. 5.0 kW of cooling covers an open-plan living room with kitchen, a larger office or a small shop up to 50 m². The indoor unit is wider (990 mm) to distribute air evenly in longer rooms.</p><p>The RXF50E outdoor unit allows up to 30 m of piping and a 20 m height difference, so it can go on a roof or a more distant facade. Made to order, delivery in 10–14 days.</p>',
        metaTitle: 'Daikin Sensira+ FTXF50E 5.0 kW — wall-mounted air conditioner',
        metaDescription:
          'Daikin Sensira+ FTXF50E 5 kW for 40–50 m². A++/A+, 26 dB, wifi, R32, piping up to 30 m. Made to order 10–14 days, price with installation.',
        uspBullets: [
          'For spaces of 40–50 m²',
          'Piping up to 30 m, height difference 20 m',
          'Built-in wifi, Onecta app',
          'Heats down to −15 °C outdoors',
        ],
      },
      de: {
        name: 'Daikin Sensira+ FTXF50E 5,0 kW',
        slug: 'daikin-sensira-plus-ftxf50e-5-kw',
        shortDescription:
          '5,0 kW für offene Bereiche mit 40–50 m² — Wohnküche oder Büro. Heizt bis −15 °C.',
        descriptionHtml:
          '<p>Das stärkste Einzelraum-Modell der Sensira+-Reihe. 5,0 kW Kühlleistung reichen für eine offene Wohnküche, ein größeres Büro oder ein kleines Geschäft bis 50 m². Das Innengerät ist breiter (990 mm), um die Luft auch in längeren Räumen gleichmäßig zu verteilen.</p><p>Das Außengerät RXF50E erlaubt Leitungen bis 30 m und 20 m Höhenunterschied und kann daher auch aufs Dach oder an eine entferntere Fassade. Auf Bestellung, Lieferung in 10–14 Tagen.</p>',
        metaTitle: 'Daikin Sensira+ FTXF50E 5,0 kW — Wand-Klimagerät',
        metaDescription:
          'Daikin Sensira+ FTXF50E 5 kW für 40–50 m². A++/A+, 26 dB, WLAN, R32, Leitung bis 30 m. Auf Bestellung 10–14 Tage, Preis mit Montage.',
        uspBullets: [
          'Für Flächen von 40–50 m²',
          'Leitung bis 30 m, Höhenunterschied 20 m',
          'WLAN integriert, Onecta-App',
          'Heizt bis −15 °C Außentemperatur',
        ],
      },
    },
  }),

  splitAc({
    sku: 'DAI-FTXM35R',
    brandSlug: 'daikin',
    indoorModel: 'FTXM35R',
    outdoorModel: 'RXM35R',
    coolingKw: 3.4,
    coolingRangeKw: [1.4, 4.0],
    heatingKw: 4.0,
    heatingRangeKw: [1.4, 5.2],
    areaM2: [25, 35],
    classCooling: 'APPP',
    classHeating: 'APPP',
    seer: 8.73,
    scop: 5.15,
    annualCoolingKwh: 136,
    annualHeatingKwh: 897,
    noiseIndoorDb: [19, 45],
    noiseOutdoorDb: 46,
    refrigerantChargeKg: 0.76,
    operatingTemp: [-20, 46],
    maxPipeLengthM: 20,
    maxHeightDiffM: 15,
    indoorMm: [295, 778, 272],
    indoorKg: 10,
    outdoorMm: [550, 765, 285],
    outdoorKg: 32,
    hasWifi: true,
    wifiNote: {
      sk: 'Áno, vstavaný modul (aplikácia Onecta)',
      en: 'Yes, built-in (Onecta app)',
      uk: 'Так, вбудований модуль (застосунок Onecta)',
      de: 'Ja, integriert (Onecta-App)',
    },
    filterNote: {
      sk: 'Flash Streamer, titánovo-apatitový filter',
      en: 'Flash Streamer, titanium apatite filter',
      uk: 'Flash Streamer, титаново-апатитовий фільтр',
      de: 'Flash Streamer, Titan-Apatit-Filter',
    },
    priceCents: 149000,
    costCents: 104000,
    stock: { onHand: 5, reorderPoint: 2, leadTimeDays: 2 },
    isFeatured: true,
    translations: {
      sk: {
        name: 'Daikin Perfera FTXM35R 3,4 kW',
        slug: 'daikin-perfera-ftxm35r-3-4-kw',
        shortDescription:
          'Prémiová nástenná jednotka 3,4 kW s A+++ v chladení aj kúrení. Čistenie vzduchu Flash Streamer, kúri do −20 °C.',
        descriptionHtml:
          '<p>Perfera je stredná rada Daikin, ktorá pridáva to, čo Sensira+ nemá: triedu A+++ aj v kúrení (SCOP 5,15), technológiu čistenia vzduchu Flash Streamer, snímač prítomnosti a 3D prúdenie vzduchu. Model FTXM35R s výkonom 3,4 kW je určený pre miestnosti 25–35 m².</p><p>Vonkajšia jednotka RXM35R kúri až do −20 °C, preto sa Perfera hodí aj ako hlavné kúrenie pre menší byt alebo chatu. Vnútorná jednotka pracuje od 19 dB a má vstavaný wifi modul.</p>',
        metaTitle: 'Daikin Perfera FTXM35R 3,4 kW — nástenná klimatizácia A+++',
        metaDescription:
          'Daikin Perfera FTXM35R 3,4 kW pre 25–35 m². A+++/A+++, SEER 8,73, SCOP 5,15, 19 dB, Flash Streamer, kúri do −20 °C. Skladom, cena s montážou.',
        uspBullets: [
          'A+++ v chladení aj kúrení',
          'Kúri do −20 °C — vhodná ako hlavné kúrenie',
          'Čistenie vzduchu Flash Streamer',
          'Snímač prítomnosti a 3D prúdenie',
        ],
      },
      en: {
        name: 'Daikin Perfera FTXM35R 3.4 kW',
        slug: 'daikin-perfera-ftxm35r-3-4-kw',
        shortDescription:
          'Premium 3.4 kW wall unit rated A+++ in both cooling and heating. Flash Streamer air purification, heats down to −20 °C.',
        descriptionHtml:
          "<p>Perfera is Daikin's mid range and adds what Sensira+ lacks: class A+++ in heating too (SCOP 5.15), Flash Streamer air purification, a presence sensor and 3D airflow. The 3.4 kW FTXM35R is designed for rooms of 25–35 m².</p><p>The RXM35R outdoor unit heats down to −20 °C, so Perfera also works as the main heating for a smaller flat or cottage. The indoor unit runs from 19 dB and has built-in wifi.</p>",
        metaTitle: 'Daikin Perfera FTXM35R 3.4 kW — A+++ wall-mounted air conditioner',
        metaDescription:
          'Daikin Perfera FTXM35R 3.4 kW for 25–35 m². A+++/A+++, SEER 8.73, SCOP 5.15, 19 dB, Flash Streamer, heats to −20 °C. In stock, price with installation.',
        uspBullets: [
          'A+++ in cooling and heating',
          'Heats down to −20 °C — suitable as main heating',
          'Flash Streamer air purification',
          'Presence sensor and 3D airflow',
        ],
      },
      de: {
        name: 'Daikin Perfera FTXM35R 3,4 kW',
        slug: 'daikin-perfera-ftxm35r-3-4-kw',
        shortDescription:
          'Premium-Wandgerät mit 3,4 kW und A+++ beim Kühlen und Heizen. Luftreinigung Flash Streamer, heizt bis −20 °C.',
        descriptionHtml:
          '<p>Perfera ist die mittlere Baureihe von Daikin und ergänzt, was Sensira+ fehlt: Klasse A+++ auch beim Heizen (SCOP 5,15), die Luftreinigung Flash Streamer, einen Anwesenheitssensor und 3D-Luftführung. Das Modell FTXM35R mit 3,4 kW ist für Räume von 25–35 m² ausgelegt.</p><p>Das Außengerät RXM35R heizt bis −20 °C, daher eignet sich Perfera auch als Hauptheizung für eine kleinere Wohnung oder ein Ferienhaus. Das Innengerät arbeitet ab 19 dB und hat WLAN integriert.</p>',
        metaTitle: 'Daikin Perfera FTXM35R 3,4 kW — Wand-Klimagerät A+++',
        metaDescription:
          'Daikin Perfera FTXM35R 3,4 kW für 25–35 m². A+++/A+++, SEER 8,73, SCOP 5,15, 19 dB, Flash Streamer, heizt bis −20 °C. Auf Lager, Preis mit Montage.',
        uspBullets: [
          'A+++ beim Kühlen und Heizen',
          'Heizt bis −20 °C — als Hauptheizung geeignet',
          'Luftreinigung Flash Streamer',
          'Anwesenheitssensor und 3D-Luftführung',
        ],
      },
    },
  }),

  splitAc({
    sku: 'DAI-FTXM50R',
    brandSlug: 'daikin',
    indoorModel: 'FTXM50R',
    outdoorModel: 'RXM50R',
    coolingKw: 5.0,
    coolingRangeKw: [1.7, 5.3],
    heatingKw: 5.8,
    heatingRangeKw: [1.7, 6.5],
    areaM2: [40, 50],
    classCooling: 'APP',
    classHeating: 'APP',
    seer: 7.7,
    scop: 4.7,
    annualCoolingKwh: 227,
    annualHeatingKwh: 1281,
    noiseIndoorDb: [25, 46],
    noiseOutdoorDb: 47,
    refrigerantChargeKg: 1.15,
    operatingTemp: [-20, 46],
    maxPipeLengthM: 30,
    maxHeightDiffM: 20,
    indoorMm: [295, 998, 272],
    indoorKg: 14,
    outdoorMm: [734, 870, 373],
    outdoorKg: 50,
    hasWifi: true,
    wifiNote: {
      sk: 'Áno, vstavaný modul (aplikácia Onecta)',
      en: 'Yes, built-in (Onecta app)',
      uk: 'Так, вбудований модуль (застосунок Onecta)',
      de: 'Ja, integriert (Onecta-App)',
    },
    filterNote: {
      sk: 'Flash Streamer, titánovo-apatitový filter',
      en: 'Flash Streamer, titanium apatite filter',
      uk: 'Flash Streamer, титаново-апатитовий фільтр',
      de: 'Flash Streamer, Titan-Apatit-Filter',
    },
    priceCents: 189000,
    costCents: 132000,
    stock: { onHand: 3, reorderPoint: 1, leadTimeDays: 2 },
    translations: {
      sk: {
        name: 'Daikin Perfera FTXM50R 5,0 kW',
        slug: 'daikin-perfera-ftxm50r-5-kw',
        shortDescription:
          'Perfera 5,0 kW pre 40–50 m²: A++ v oboch režimoch, kúrenie do −20 °C, Flash Streamer. Vhodná ako hlavné kúrenie chaty.',
        descriptionHtml:
          '<p>Perfera FTXM50R prináša výkon 5,0 kW pre otvorené priestory 40–50 m² so všetkými funkciami rady: Flash Streamer, snímač prítomnosti, 3D prúdenie a wifi. Vďaka kúreniu do −20 °C a SCOP 4,7 ju zákazníci často používajú ako hlavné kúrenie chát a menších domov.</p><p>Potrubie do 30 m a prevýšenie 20 m dávajú voľnosť pri umiestnení vonkajšej jednotky. Skladom v obmedzenom počte kusov.</p>',
        metaTitle: 'Daikin Perfera FTXM50R 5,0 kW — nástenná klimatizácia',
        metaDescription:
          'Daikin Perfera FTXM50R 5 kW pre 40–50 m². A++/A++, SEER 7,7, SCOP 4,7, kúri do −20 °C, wifi, R32. Skladom, cena s montážou.',
        uspBullets: [
          'Pre priestory 40–50 m²',
          'Kúri do −20 °C, SCOP 4,7',
          'Čistenie vzduchu Flash Streamer',
          'Potrubie do 30 m',
        ],
      },
      en: {
        name: 'Daikin Perfera FTXM50R 5.0 kW',
        slug: 'daikin-perfera-ftxm50r-5-kw',
        shortDescription:
          'Perfera 5.0 kW for 40–50 m²: A++ in both modes, heating to −20 °C, Flash Streamer. Suitable as main heating for a cottage.',
        descriptionHtml:
          "<p>The Perfera FTXM50R brings 5.0 kW for open spaces of 40–50 m² with all the range's features: Flash Streamer, presence sensor, 3D airflow and wifi. Thanks to heating down to −20 °C and SCOP 4.7, customers often use it as the main heating for cottages and smaller houses.</p><p>Piping up to 30 m and a 20 m height difference give freedom in placing the outdoor unit. Limited stock.</p>",
        metaTitle: 'Daikin Perfera FTXM50R 5.0 kW — wall-mounted air conditioner',
        metaDescription:
          'Daikin Perfera FTXM50R 5 kW for 40–50 m². A++/A++, SEER 7.7, SCOP 4.7, heats to −20 °C, wifi, R32. In stock, price with installation.',
        uspBullets: [
          'For spaces of 40–50 m²',
          'Heats down to −20 °C, SCOP 4.7',
          'Flash Streamer air purification',
          'Piping up to 30 m',
        ],
      },
      de: {
        name: 'Daikin Perfera FTXM50R 5,0 kW',
        slug: 'daikin-perfera-ftxm50r-5-kw',
        shortDescription:
          'Perfera 5,0 kW für 40–50 m²: A++ in beiden Betriebsarten, Heizen bis −20 °C, Flash Streamer. Als Hauptheizung im Ferienhaus geeignet.',
        descriptionHtml:
          '<p>Die Perfera FTXM50R bringt 5,0 kW für offene Bereiche von 40–50 m² mit allen Funktionen der Reihe: Flash Streamer, Anwesenheitssensor, 3D-Luftführung und WLAN. Dank Heizen bis −20 °C und SCOP 4,7 nutzen Kunden sie oft als Hauptheizung für Ferienhäuser und kleinere Häuser.</p><p>Leitungen bis 30 m und 20 m Höhenunterschied lassen Freiheit bei der Platzierung des Außengeräts. Begrenzter Lagerbestand.</p>',
        metaTitle: 'Daikin Perfera FTXM50R 5,0 kW — Wand-Klimagerät',
        metaDescription:
          'Daikin Perfera FTXM50R 5 kW für 40–50 m². A++/A++, SEER 7,7, SCOP 4,7, heizt bis −20 °C, WLAN, R32. Auf Lager, Preis mit Montage.',
        uspBullets: [
          'Für Flächen von 40–50 m²',
          'Heizt bis −20 °C, SCOP 4,7',
          'Luftreinigung Flash Streamer',
          'Leitung bis 30 m',
        ],
      },
    },
  }),

  splitAc({
    sku: 'MIT-MSZ-HR35VF',
    brandSlug: 'mitsubishi-electric',
    indoorModel: 'MSZ-HR35VF',
    outdoorModel: 'MUZ-HR35VF',
    coolingKw: 3.4,
    coolingRangeKw: [1.1, 3.8],
    heatingKw: 3.6,
    heatingRangeKw: [1.0, 4.4],
    areaM2: [25, 35],
    classCooling: 'APP',
    classHeating: 'AP',
    seer: 6.5,
    scop: 4.0,
    annualCoolingKwh: 183,
    annualHeatingKwh: 1260,
    noiseIndoorDb: [21, 43],
    noiseOutdoorDb: 49,
    refrigerantChargeKg: 0.65,
    operatingTemp: [-10, 46],
    maxPipeLengthM: 20,
    maxHeightDiffM: 12,
    indoorMm: [280, 838, 228],
    indoorKg: 9,
    outdoorMm: [538, 699, 249],
    outdoorKg: 25,
    hasWifi: false,
    priceCents: 74900,
    costCents: 52000,
    stock: { onHand: 14, reorderPoint: 4, leadTimeDays: 2 },
    isFeatured: true,
    translations: {
      sk: {
        name: 'Mitsubishi Electric MSZ-HR35VF 3,4 kW',
        slug: 'mitsubishi-electric-msz-hr35vf-3-4-kw',
        shortDescription:
          'Cenovo dostupná značková klimatizácia 3,4 kW pre 25–35 m². Spoľahlivý kompresor Mitsubishi, wifi ako voliteľný modul.',
        descriptionHtml:
          '<p>MSZ-HR je základná rada Mitsubishi Electric pre zákazníkov, ktorí chcú japonský kompresor a servisné zázemie bez príplatku za prémiové funkcie. Výkon 3,4 kW pokryje obývačku alebo spálňu 25–35 m²; v chladení dosahuje triedu A++, v kúrení A+.</p><p>Vnútorná jednotka pracuje od 21 dB. Wifi ovládanie sa dopĺňa modulom MAC-567IF-E, ktorý nájdete v príslušenstve. Kúrenie funguje do −10 °C vonkajšej teploty, čo postačuje ako doplnkové kúrenie v prechodnom období.</p>',
        metaTitle: 'Mitsubishi Electric MSZ-HR35VF 3,4 kW — nástenná klimatizácia',
        metaDescription:
          'Mitsubishi Electric MSZ-HR35VF 3,4 kW pre 25–35 m². A++/A+, 21 dB, R32. Skladom 14 ks, cena s montážou, certifikovaná montáž.',
        uspBullets: [
          'Pre miestnosti 25–35 m²',
          'Japonský kompresor, 5-ročná záruka pri našej montáži',
          'Hlučnosť od 21 dB',
          'Skladom, doručenie do 48 h',
        ],
      },
      en: {
        name: 'Mitsubishi Electric MSZ-HR35VF 3.4 kW',
        slug: 'mitsubishi-electric-msz-hr35vf-3-4-kw',
        shortDescription:
          'Affordable brand-name 3.4 kW unit for 25–35 m². Reliable Mitsubishi compressor, wifi as an optional module.',
        descriptionHtml:
          "<p>MSZ-HR is Mitsubishi Electric's entry range for customers who want a Japanese compressor and service backing without paying for premium features. 3.4 kW covers a 25–35 m² living room or bedroom; it is rated A++ in cooling and A+ in heating.</p><p>The indoor unit runs from 21 dB. Wifi control is added with the MAC-567IF-E module from the accessories. Heating works down to −10 °C outdoors, enough for supplementary heating in spring and autumn.</p>",
        metaTitle: 'Mitsubishi Electric MSZ-HR35VF 3.4 kW — wall-mounted air conditioner',
        metaDescription:
          'Mitsubishi Electric MSZ-HR35VF 3.4 kW for 25–35 m². A++/A+, 21 dB, R32. 14 in stock, price with installation, certified installers.',
        uspBullets: [
          'For rooms of 25–35 m²',
          'Japanese compressor, 5-year warranty with our installation',
          'From 21 dB',
          'In stock, delivery within 48 h',
        ],
      },
      de: {
        name: 'Mitsubishi Electric MSZ-HR35VF 3,4 kW',
        slug: 'mitsubishi-electric-msz-hr35vf-3-4-kw',
        shortDescription:
          'Preiswertes Markengerät mit 3,4 kW für 25–35 m². Zuverlässiger Mitsubishi-Kompressor, WLAN als optionales Modul.',
        descriptionHtml:
          '<p>MSZ-HR ist die Einstiegsreihe von Mitsubishi Electric für Kunden, die einen japanischen Kompressor und Service-Rückhalt ohne Aufpreis für Premiumfunktionen möchten. 3,4 kW decken ein Wohn- oder Schlafzimmer mit 25–35 m² ab; beim Kühlen Klasse A++, beim Heizen A+.</p><p>Das Innengerät arbeitet ab 21 dB. Die WLAN-Steuerung wird mit dem Modul MAC-567IF-E aus dem Zubehör ergänzt. Das Heizen funktioniert bis −10 °C Außentemperatur — ausreichend als Zusatzheizung in der Übergangszeit.</p>',
        metaTitle: 'Mitsubishi Electric MSZ-HR35VF 3,4 kW — Wand-Klimagerät',
        metaDescription:
          'Mitsubishi Electric MSZ-HR35VF 3,4 kW für 25–35 m². A++/A+, 21 dB, R32. 14 Stück auf Lager, Preis mit Montage, zertifizierte Monteure.',
        uspBullets: [
          'Für Räume von 25–35 m²',
          'Japanischer Kompressor, 5 Jahre Garantie bei unserer Montage',
          'Ab 21 dB',
          'Auf Lager, Lieferung innerhalb von 48 h',
        ],
      },
    },
  }),

  splitAc({
    sku: 'MIT-MSZ-AP35VGK',
    brandSlug: 'mitsubishi-electric',
    indoorModel: 'MSZ-AP35VGK',
    outdoorModel: 'MUZ-AP35VG',
    coolingKw: 3.5,
    coolingRangeKw: [0.8, 4.0],
    heatingKw: 4.0,
    heatingRangeKw: [1.0, 5.4],
    areaM2: [25, 35],
    classCooling: 'APPP',
    classHeating: 'APP',
    seer: 8.6,
    scop: 4.7,
    annualCoolingKwh: 142,
    annualHeatingKwh: 1013,
    noiseIndoorDb: [19, 42],
    noiseOutdoorDb: 49,
    refrigerantChargeKg: 0.75,
    operatingTemp: [-15, 46],
    maxPipeLengthM: 20,
    maxHeightDiffM: 12,
    indoorMm: [299, 798, 232],
    indoorKg: 10.5,
    outdoorMm: [550, 800, 285],
    outdoorKg: 30,
    hasWifi: true,
    wifiNote: {
      sk: 'Áno, vstavaný modul (aplikácia MELCloud)',
      en: 'Yes, built-in (MELCloud app)',
      uk: 'Так, вбудований модуль (застосунок MELCloud)',
      de: 'Ja, integriert (MELCloud-App)',
    },
    priceCents: 119000,
    costCents: 83000,
    stock: { onHand: 6, reorderPoint: 2, leadTimeDays: 2 },
    translations: {
      sk: {
        name: 'Mitsubishi Electric MSZ-AP35VGK 3,5 kW',
        slug: 'mitsubishi-electric-msz-ap35vgk-3-5-kw',
        shortDescription:
          'Kompaktná jednotka 3,5 kW s A+++ v chladení a wifi v základe. Kúri do −15 °C, hlučnosť od 19 dB.',
        descriptionHtml:
          '<p>MSZ-AP je najpredávanejšia rada Mitsubishi Electric na Slovensku. Verzia VGK má vstavaný wifi modul a ovláda sa cez aplikáciu MELCloud. Výkon 3,5 kW je určený pre miestnosti 25–35 m²; trieda A+++ v chladení (SEER 8,6) a A++ v kúrení (SCOP 4,7).</p><p>Vnútorná jednotka má široký rozsah výkonu od 0,8 kW, takže v miernom počasí beží veľmi ticho a úsporne. Kúrenie funguje do −15 °C. Vhodná do spální aj obývačiek.</p>',
        metaTitle: 'Mitsubishi Electric MSZ-AP35VGK 3,5 kW — nástenná klimatizácia',
        metaDescription:
          'Mitsubishi Electric MSZ-AP35VGK 3,5 kW pre 25–35 m². A+++/A++, SEER 8,6, 19 dB, wifi MELCloud, R32. Skladom, cena s montážou.',
        uspBullets: [
          'Pre miestnosti 25–35 m²',
          'A+++ v chladení, SEER 8,6',
          'Wifi vstavané, aplikácia MELCloud',
          'Kúri do −15 °C',
        ],
      },
      en: {
        name: 'Mitsubishi Electric MSZ-AP35VGK 3.5 kW',
        slug: 'mitsubishi-electric-msz-ap35vgk-3-5-kw',
        shortDescription:
          'Compact 3.5 kW unit with A+++ cooling and built-in wifi. Heats down to −15 °C, from 19 dB.',
        descriptionHtml:
          "<p>MSZ-AP is Mitsubishi Electric's best-selling range in Slovakia. The VGK version has built-in wifi and is controlled via the MELCloud app. 3.5 kW suits rooms of 25–35 m²; class A+++ in cooling (SEER 8.6) and A++ in heating (SCOP 4.7).</p><p>The indoor unit modulates from 0.8 kW, so in mild weather it runs very quietly and economically. Heating works down to −15 °C. Suitable for bedrooms and living rooms alike.</p>",
        metaTitle: 'Mitsubishi Electric MSZ-AP35VGK 3.5 kW — wall-mounted air conditioner',
        metaDescription:
          'Mitsubishi Electric MSZ-AP35VGK 3.5 kW for 25–35 m². A+++/A++, SEER 8.6, 19 dB, MELCloud wifi, R32. In stock, price with installation.',
        uspBullets: [
          'For rooms of 25–35 m²',
          'A+++ cooling, SEER 8.6',
          'Built-in wifi, MELCloud app',
          'Heats down to −15 °C',
        ],
      },
      de: {
        name: 'Mitsubishi Electric MSZ-AP35VGK 3,5 kW',
        slug: 'mitsubishi-electric-msz-ap35vgk-3-5-kw',
        shortDescription:
          'Kompaktes Gerät mit 3,5 kW, A+++ beim Kühlen und integriertem WLAN. Heizt bis −15 °C, ab 19 dB.',
        descriptionHtml:
          '<p>MSZ-AP ist die meistverkaufte Reihe von Mitsubishi Electric in der Slowakei. Die Version VGK hat WLAN integriert und wird über die MELCloud-App gesteuert. 3,5 kW sind für Räume von 25–35 m² ausgelegt; Klasse A+++ beim Kühlen (SEER 8,6) und A++ beim Heizen (SCOP 4,7).</p><p>Das Innengerät moduliert ab 0,8 kW und läuft bei mildem Wetter daher sehr leise und sparsam. Das Heizen funktioniert bis −15 °C. Für Schlaf- und Wohnzimmer geeignet.</p>',
        metaTitle: 'Mitsubishi Electric MSZ-AP35VGK 3,5 kW — Wand-Klimagerät',
        metaDescription:
          'Mitsubishi Electric MSZ-AP35VGK 3,5 kW für 25–35 m². A+++/A++, SEER 8,6, 19 dB, WLAN MELCloud, R32. Auf Lager, Preis mit Montage.',
        uspBullets: [
          'Für Räume von 25–35 m²',
          'A+++ beim Kühlen, SEER 8,6',
          'WLAN integriert, MELCloud-App',
          'Heizt bis −15 °C',
        ],
      },
    },
  }),
];
