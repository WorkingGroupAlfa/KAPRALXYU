/**
 * German legal texts — informative translation of the Slovak originals (the Slovak wording prevails).
 * REVIEW: native check — and legal check for cross-border consumers.
 */
import type { LegalTexts } from './legal.js';

const review = '<!-- REVIEW: native check -->\n';

export const legalDe: LegalTexts = {
  terms: {
    title: 'Allgemeine Geschäftsbedingungen',
    slug: 'agb',
    excerpt:
      'Allgemeine Geschäftsbedingungen des Onlineshops {{legalName}} für den Verkauf von Waren und Montageleistungen.',
    metaTitle: 'Allgemeine Geschäftsbedingungen',
    metaDescription:
      'AGB von {{legalName}}: Bestellung, Preise, Lieferung, Montage, Zahlung, Mängelhaftung, Widerruf und Streitbeilegung.',
    bodyHtml:
      review +
      `
<p class="lead">Diese Allgemeinen Geschäftsbedingungen („AGB“) regeln die Rechte und Pflichten von Verkäufer und Käufer beim Kauf von Waren und der Bestellung von Leistungen über den auf dieser Domain betriebenen Onlineshop („Shop“). Der Vertrag wird in slowakischer Sprache geschlossen; diese deutsche Fassung dient der Information, bei Abweichungen gilt der slowakische Wortlaut.</p>

<h2 id="verkaeufer">1. Verkäufer</h2>
<p><strong>{{legalName}}</strong>, Sitz {{address}}, Firmen-ID (IČO) {{ico}}, Steuernummer (DIČ) {{dic}}, USt-IdNr. {{icDph}}, eingetragen im {{registry}} („Verkäufer“, „wir“).<br>E-Mail: <a href="mailto:{{email}}">{{email}}</a> · Telefon: {{phone}} · Geschäftszeiten: Montag – Freitag 8:00 – 17:00 Uhr.</p>
<p>Aufsichtsbehörde: {{supervisor}}.</p>

<h2 id="begriffe">2. Begriffe</h2>
<ul>
<li><strong>Verbraucher</strong> ist eine natürliche Person, die beim Vertragsschluss nicht im Rahmen ihrer gewerblichen, beruflichen oder selbständigen Tätigkeit handelt (Gesetz Nr. 108/2024 Slg. über den Verbraucherschutz).</li>
<li><strong>Unternehmer</strong> ist ein Käufer, der in der Bestellung eine Firmen-ID oder USt-IdNr. angibt; die nur Verbrauchern vorbehaltenen Bestimmungen (insbesondere das 14-tägige Widerrufsrecht ohne Angabe von Gründen) gelten für ihn nicht.</li>
<li><strong>Ware</strong> sind Klimaanlagen, Wärmepumpen, Heizgeräte, Lüftungsgeräte, Warmwasserbereiter und Zubehör aus dem Shop.</li>
<li><strong>Leistung</strong> ist insbesondere Montage, Inbetriebnahme, Service und damit verbundene Arbeiten, mit der Ware oder separat bestellt.</li>
</ul>

<h2 id="bestellung">3. Bestellung und Vertragsschluss</h2>
<ol>
<li>Die Darstellung der Waren im Shop ist eine Aufforderung zur Abgabe eines Angebots. Der Käufer bestellt, indem er Ware in den Warenkorb legt, seine Daten eingibt und <em>Zahlungspflichtig bestellen</em> klickt.</li>
<li>Vor dem Absenden kann der Käufer alle Angaben prüfen und ändern. Mit dem Absenden bestätigt er, diese AGB, die Widerrufsbelehrung und die Datenschutzerklärung zur Kenntnis genommen zu haben.</li>
<li>Den Eingang bestätigen wir per automatischer E-Mail mit der Bestellnummer; mit Zugang dieser Bestätigung kommt der Vertrag zustande. Bei Bestellware oder Montage prüfen wir ggf. zuerst Verfügbarkeit und technische Voraussetzungen; dann kommt der Vertrag erst mit unserer ausdrücklichen Bestätigung zustande.</li>
<li>Der Vertragstext (Bestellung + AGB) wird gespeichert und dem Käufer per E-Mail zugesandt.</li>
</ol>

<h2 id="preise">4. Preise und Rabatte</h2>
<ol>
<li>Alle Preise verstehen sich in Euro inklusive der zum Bestellzeitpunkt geltenden Mehrwertsteuer (slowakischer Regelsatz 23 %). Unternehmer können die Anzeige auf Nettopreise umstellen; maßgeblich ist der Preis im Warenkorb und in der Bestellbestätigung.</li>
<li>Der Warenpreis enthält keine Versand-, Montage- oder Recyclingkosten, sofern diese nicht gesondert im Warenkorb ausgewiesen sind. Der Recyclingbeitrag (WEEE) wird als eigene Zeile angezeigt.</li>
<li>Bei Rabatten geben wir auch den niedrigsten Preis der letzten 30 Tage vor dem Rabatt an.</li>
<li>Ein offensichtlich fehlerhafter Preis (z. B. um eine Größenordnung unter dem üblichen Preis) verpflichtet uns nicht zum Verkauf zu diesem Preis; wir informieren den Käufer unverzüglich und ermöglichen die Stornierung.</li>
</ol>

<h2 id="zahlung">5. Zahlung</h2>
<ul>
<li><strong>Karte online</strong> (Visa, Mastercard, Apple Pay, Google Pay) — Abwicklung über den Zahlungsdienstleister; Kartendaten sehen wir nicht.</li>
<li><strong>Banküberweisung</strong> gegen Proforma-Rechnung mit Verwendungszweck; die Ware wird 30 Minuten nach der Bestellung und danach bis zum Zahlungseingang (i. d. R. 3 Werktage) reserviert, anschließend kann die Bestellung storniert werden.</li>
<li><strong>Nachnahme</strong> — gegen die im Warenkorb angezeigte Gebühr, verfügbar bis zum an der Kasse genannten Höchstbetrag.</li>
</ul>
<p>Die Rechnung wird nach Zahlung elektronisch an die in der Bestellung angegebene E-Mail-Adresse gesandt; der Käufer stimmt dem zu.</p>

<h2 id="lieferung">6. Lieferung</h2>
<ol>
<li>Wir liefern innerhalb der Slowakischen Republik. Lieferungen in andere EU-Mitgliedstaaten sind nach individueller Vereinbarung möglich; die Mehrwertsteuer richtet sich dann nach dem Bestimmungsland.</li>
<li>Die Lieferzeit ist beim Produkt und im Warenkorb angegeben. Lagerware versenden wir innerhalb von 2 Werktagen nach Zahlungseingang (Nachnahme: nach Bestellbestätigung). Können wir nicht fristgerecht liefern, informieren wir den Käufer und vereinbaren einen neuen Termin; ein Verbraucher kann zurücktreten, wenn er den neuen Termin nicht akzeptiert.</li>
<li>Versandarten und Preise finden Sie unter <a href="/de/versand-und-zahlung">Versand und Zahlung</a> und im Warenkorb. Außengeräte und Ware über 30 kg liefern wir auf Palette bis zur ersten abschließbaren Tür.</li>
<li>Prüfen Sie die Ware bei Erhalt; sichtbare Verpackungsschäden sind beim Zusteller zu vermerken und uns innerhalb von 24 Stunden zu melden. Die Gefahr geht mit der Übernahme auf den Käufer über.</li>
</ol>

<h2 id="montage">7. Montage und Kältemittel (F-Gase)</h2>
<ol>
<li>Split-Klimaanlagen und Wärmepumpen sind mit fluorierten Treibhausgasen vorbefüllt. Nach der Verordnung (EU) 2024/573 dürfen sie nur von zertifizierten Personen installiert werden. Bei der Bestellung solcher Ware muss der Käufer daher wählen: (a) Montage durch uns, (b) Angabe der Zertifikatsnummer des eigenen Installateurs oder (c) Bestätigung, selbst ein zertifiziertes Unternehmen zu sein. Ohne diese Wahl kann die Bestellung nicht abgeschlossen werden.</li>
<li>Die Montage ist eine eigene Leistung zum Tarif im Warenkorb (die Basismontage enthält die angegebene Leitungslänge; weitere Meter, Arbeiten in der Höhe und eine Kondensatpumpe werden gesondert berechnet). Den Termin vereinbaren wir telefonisch innerhalb von 3 Werktagen nach Zahlung; wir montieren im auf der Seite <a href="/de/montage">Montage</a> genannten Servicegebiet.</li>
<li>Der Käufer stellt den Zugang zum Montageort, einen den technischen Anforderungen entsprechenden Stromanschluss und die Zustimmung des Eigentümers (z. B. Hausverwaltung) zur Aufstellung des Außengeräts sicher. Durch die Örtlichkeit bedingte Mehrarbeit wird nach Freigabe durch den Käufer berechnet.</li>
<li>Verlangt ein Verbraucher, dass die Leistung vor Ablauf der Widerrufsfrist beginnt, und wurde sie vollständig erbracht, erlischt das Widerrufsrecht für den Dienstleistungsvertrag. Das Recht, die Ware innerhalb von 14 Tagen zurückzugeben, bleibt unberührt — außer bei Ware, die bei der Montage untrennbar mit anderen Sachen vermischt wurde oder deren Kältekreislauf geöffnet wurde.</li>
</ol>

<h2 id="maengel">8. Mängelhaftung und Garantie</h2>
<ol>
<li>Der Verkäufer haftet Verbrauchern für Mängel, die bei Übergabe vorliegen und innerhalb von <strong>zwei Jahren</strong> nach Übergabe auftreten (slowakisches BGB i. d. F. ab 1. 7. 2024). Ein innerhalb von 12 Monaten auftretender Mangel gilt als bei Übergabe vorhanden, sofern nicht das Gegenteil bewiesen wird.</li>
<li>Verfahren, Fristen und Abhilfe regelt unsere <a href="/de/reklamationsordnung">Reklamationsordnung</a>.</li>
<li>Hersteller gewähren über das Gesetz hinaus eine Herstellergarantie (i. d. R. 3–5 Jahre bei zertifizierter Montage und Registrierung). Ihre Bedingungen stehen in der Garantiekarte oder auf der Produktseite und schränken die gesetzlichen Rechte des Verbrauchers nicht ein.</li>
<li>Für Unternehmer gilt das Handelsgesetzbuch; Mängel sind innerhalb von 12 Monaten geltend zu machen, sofern nichts anderes vereinbart ist.</li>
</ol>

<h2 id="widerruf">9. Widerruf</h2>
<p>Verbraucher können einen Fernabsatzvertrag ohne Angabe von Gründen innerhalb von <strong>14 Tagen</strong> nach Erhalt der Ware widerrufen. Ausführliche Belehrung, Ausnahmen (z. B. Sonderanfertigungen, geöffneter Kältekreislauf, vollständig erbrachte Leistung) und das Formular finden Sie unter <a href="/de/widerruf">Widerruf</a>.</p>

<h2 id="datenschutz">10. Datenschutz</h2>
<p>Wir verarbeiten personenbezogene Daten gemäß Verordnung (EU) 2016/679 (DSGVO) und Gesetz Nr. 18/2018 Slg. Einzelheiten in der <a href="/de/datenschutz">Datenschutzerklärung</a>.</p>

<h2 id="streit">11. Alternative Streitbeilegung</h2>
<p>Verbraucher können sich mit einem Abhilfeersuchen an <a href="mailto:{{email}}">{{email}}</a> wenden. Lehnen wir ab oder antworten wir nicht innerhalb von 30 Tagen, kann der Verbraucher einen Antrag auf alternative Streitbeilegung bei einer ADR-Stelle nach Gesetz Nr. 391/2015 Slg. stellen, insbesondere bei der Slowakischen Handelsinspektion (<a href="https://www.soi.sk" rel="noopener">www.soi.sk</a>). Siehe <a href="/de/streitbeilegung">Streitbeilegung</a>.</p>

<h2 id="schluss">12. Schlussbestimmungen</h2>
<ol>
<li>Soweit diese AGB nichts regeln, gilt das Recht der Slowakischen Republik. Die Rechtswahl entzieht dem Verbraucher nicht den Schutz des Rechts seines gewöhnlichen Aufenthaltsstaats.</li>
<li>Diese AGB gelten ab {{updated}}. Für den Käufer gilt die am Tag der Bestellung gültige Fassung, die mit der Bestätigung übersandt wird.</li>
<li>Aufsichtsbehörde: {{supervisor}}.</li>
</ol>
`,
  },

  privacy: {
    title: 'Datenschutzerklärung',
    slug: 'datenschutz',
    excerpt:
      'Wie {{legalName}} personenbezogene Daten von Kunden und Besuchern verarbeitet: Zwecke, Rechtsgrundlagen, Empfänger, Speicherdauer und Ihre Rechte.',
    metaTitle: 'Datenschutzerklärung',
    metaDescription:
      'Informationen zur Verarbeitung personenbezogener Daten nach DSGVO: Verantwortlicher, Zwecke, Rechtsgrundlagen, Speicherdauer, Empfänger und Betroffenenrechte inkl. Antragsformular.',
    bodyHtml:
      review +
      `
<p class="lead">Dieses Dokument erklärt, welche personenbezogenen Daten wir verarbeiten, warum, wie lange und welche Rechte Sie haben. Die Verarbeitung erfolgt nach der Verordnung (EU) 2016/679 (DSGVO) und dem slowakischen Gesetz Nr. 18/2018 Slg.</p>

<h2 id="verantwortlicher">1. Verantwortlicher</h2>
<p><strong>{{legalName}}</strong>, {{address}}, Firmen-ID {{ico}}, E-Mail <a href="mailto:{{email}}">{{email}}</a>, Telefon {{phone}}. Einen Datenschutzbeauftragten haben wir nicht bestellt, da keine Pflicht besteht; wenden Sie sich in Datenschutzfragen an die genannte E-Mail-Adresse.</p>

<h2 id="zwecke">2. Zwecke, Rechtsgrundlagen und Speicherdauer</h2>
<div class="table-wrap"><table>
<thead><tr><th>Zweck</th><th>Daten</th><th>Rechtsgrundlage</th><th>Speicherdauer</th></tr></thead>
<tbody>
<tr><td>Bestellabwicklung, Lieferung und Montage</td><td>Name, Adresse, E-Mail, Telefon, Bestelldaten, Firmen-IDs bei Unternehmern</td><td>Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO)</td><td>Vertragsdauer und Haftungsfrist, höchstens 5 Jahre ab Lieferung</td></tr>
<tr><td>Buchhaltung und Steuern</td><td>Rechnungsdaten, Zahlungsbelege</td><td>rechtliche Verpflichtung (Art. 6 Abs. 1 lit. c)</td><td>10 Jahre ab Ende des Geschäftsjahres</td></tr>
<tr><td>Reklamation und Widerruf</td><td>Kontaktdaten, Bestelldaten, Mangelbeschreibung</td><td>rechtliche Verpflichtung und Vertrag</td><td>3 Jahre nach Erledigung</td></tr>
<tr><td>Unverbindliche Anfrage, Leistungsberechnung, Montageanfrage</td><td>Name, Telefon, E-Mail, Raumdaten</td><td>vorvertragliche Maßnahmen auf Ihre Anfrage (Art. 6 Abs. 1 lit. b)</td><td>12 Monate ab letztem Kontakt</td></tr>
<tr><td>Benachrichtigung bei Verfügbarkeit</td><td>E-Mail</td><td>Einwilligung (Art. 6 Abs. 1 lit. a)</td><td>bis zum Versand oder Widerruf, höchstens 12 Monate</td></tr>
<tr><td>Nachweis der Pflichterfüllung (Reservierung, Cookie-Einwilligung, F-Gase)</td><td>technische Protokolle, Richtlinienversion, Zeitpunkt, IP-Hash</td><td>berechtigtes Interesse (Art. 6 Abs. 1 lit. f) — Nachweisbarkeit der Einwilligung und F-Gas-Konformität</td><td>3 Jahre; F-Gas-Aufzeichnungen 5 Jahre</td></tr>
<tr><td>Sicherheit und Betrugsprävention</td><td>IP-Adresse, Browserdaten, Zugriffsprotokolle</td><td>berechtigtes Interesse (Art. 6 Abs. 1 lit. f)</td><td>90 Tage</td></tr>
<tr><td>Analyse und Marketing (Google Analytics 4, Google Ads)</td><td>Cookie-Kennungen, Nutzungsverhalten</td><td>Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, ePrivacy)</td><td>siehe <a href="/de/cookies">Cookie-Richtlinie</a>, höchstens 24 Monate</td></tr>
</tbody></table></div>
<p>Die für den Vertragsschluss erforderlichen Daten sind eine vertragliche Voraussetzung; ohne sie können wir die Bestellung nicht ausführen. Weitere Daten geben Sie freiwillig an.</p>

<h2 id="empfaenger">3. Empfänger</h2>
<ul>
<li>Spediteure und Montagetechniker (soweit für Lieferung und Montage erforderlich),</li>
<li>der Zahlungsdienstleister (Stripe Payments Europe, Ltd., Irland) — eigenständiger Verantwortlicher für Zahlungsdaten,</li>
<li>die Bank bei Überweisung,</li>
<li>Hosting-, E-Mail- und IT-Dienstleister (Auftragsverarbeiter nach Art. 28 DSGVO),</li>
<li>Buchhaltung und Steuerberatung,</li>
<li>Google Ireland Ltd. — nur bei Einwilligung in Analyse- oder Marketing-Cookies,</li>
<li>Behörden, soweit gesetzlich vorgeschrieben.</li>
</ul>
<p>Eine Übermittlung in Drittländer außerhalb der EU/des EWR findet nur bei Google-Diensten statt, abgesichert durch den Angemessenheitsbeschluss (EU-US Data Privacy Framework) und Standardvertragsklauseln.</p>

<h2 id="rechte">4. Ihre Rechte</h2>
<p>Sie haben das Recht auf <strong>Auskunft</strong> (Art. 15), <strong>Berichtigung</strong> (Art. 16), <strong>Löschung</strong> (Art. 17), <strong>Einschränkung</strong> (Art. 18), <strong>Datenübertragbarkeit</strong> (Art. 20), das Recht auf <strong>Widerspruch</strong> gegen Verarbeitung auf Grundlage berechtigter Interessen (Art. 21) und das Recht, eine <strong>Einwilligung jederzeit zu widerrufen</strong>, ohne dass die Rechtmäßigkeit der bisherigen Verarbeitung berührt wird. Wir antworten innerhalb eines Monats; bei komplexen Anträgen kann die Frist um zwei Monate verlängert werden, worüber wir Sie informieren.</p>
<p>Beschwerden richten Sie an die Aufsichtsbehörde: <strong>Amt für den Schutz personenbezogener Daten der Slowakischen Republik</strong>, Hraničná 12, 820 07 Bratislava 27, <a href="https://dataprotection.gov.sk" rel="noopener">dataprotection.gov.sk</a>.</p>

<h3 id="antrag">Rechte online ausüben</h3>
<p>Senden Sie Ihren Antrag an <a href="mailto:{{email}}">{{email}}</a> oder nutzen Sie dieses Formular. Zur Identitätsprüfung können wir zusätzliche Angaben (z. B. die Bestellnummer) erbitten.</p>
<!-- slot:dataRequestForm -->

<h2 id="cookies">5. Cookies und ähnliche Technologien</h2>
<p>Wir verwenden ein eigenes Einwilligungstool. Notwendige Cookies funktionieren ohne Einwilligung; Analyse- und Marketing-Cookies nur nach Ihrer Entscheidung im Cookie-Banner. Die vollständige Liste mit Zweck und Laufzeit finden Sie in der <a href="/de/cookies">Cookie-Richtlinie</a>, wo Sie Ihre Entscheidung jederzeit ändern können.</p>

<h2 id="automatisiert">6. Automatisierte Entscheidungen und Profiling</h2>
<p>Wir treffen keine automatisierten Entscheidungen mit Rechtswirkung. Produktempfehlungen (z. B. der Leistungsrechner) beruhen ausschließlich auf Ihren Eingaben und dienen der Information.</p>

<h2 id="aenderungen">7. Änderungen</h2>
<p>Version {{policyVersion}}, gültig ab {{updated}}. Wesentliche Änderungen kündigen wir auf der Website an und holen die Cookie-Einwilligung erneut ein, wenn sie betroffen ist.</p>
`,
  },

  complaints: {
    title: 'Reklamationsordnung',
    slug: 'reklamationsordnung',
    excerpt:
      'Wie Sie einen Mangel an Ware oder Montage reklamieren, welche Fristen gelten und wie wir die Reklamation bearbeiten.',
    metaTitle: 'Reklamationsordnung',
    metaDescription:
      'Reklamationsordnung von {{legalName}}: Mängelhaftung 2 Jahre, Reklamationsweg, 30-Tage-Frist, Reparatur, Austausch, Erstattung und Montagereklamation.',
    bodyHtml:
      review +
      `
<p class="lead">Diese Reklamationsordnung regelt die Geltendmachung von Rechten aus mangelhaften Waren und Leistungen, die bei {{legalName}} („Verkäufer“) gekauft wurden. Sie folgt dem slowakischen BGB i. d. F. ab 1. 7. 2024 und dem Gesetz Nr. 108/2024 Slg. über den Verbraucherschutz.</p>

<h2 id="umfang">1. Wofür wir haften</h2>
<ol>
<li>Wir haften dafür, dass die Ware bei Lieferung die vereinbarten Eigenschaften (Menge, Qualität, Funktion, Kompatibilität, Zubehör und Anleitung) sowie die für Waren gleicher Art üblichen Eigenschaften hat, die der Käufer vernünftigerweise erwarten darf, einschließlich öffentlicher Aussagen des Herstellers (Energielabel, Produktdatenblatt).</li>
<li>Bei Montage durch uns haften wir auch für Mängel infolge fehlerhafter Installation durch uns oder unter unserer Verantwortung.</li>
<li>Wir haften nicht für Mängel durch normale Abnutzung, mechanische Beschädigung, Bedienung entgegen der Anleitung, vernachlässigte Wartung (z. B. ungereinigte Filter), Eingriffe Unbefugter in den Kältekreislauf, ungeeignete Elektroinstallation oder höhere Gewalt.</li>
</ol>

<h2 id="fristen">2. Fristen</h2>
<ol>
<li>Verbraucher können Mängel rügen, die innerhalb von <strong>2 Jahren</strong> nach Übergabe auftreten (bei Gebrauchtware kann mindestens 1 Jahr vereinbart werden).</li>
<li>Ein innerhalb von 12 Monaten auftretender Mangel gilt als bei Übergabe vorhanden, sofern wir nicht das Gegenteil beweisen oder die Art der Ware bzw. des Mangels dies ausschließt.</li>
<li>Mängel sind unverzüglich nach Entdeckung, spätestens bis zum Ablauf der genannten Frist zu rügen. Die Zeit zwischen Rüge und Abhilfe wird nicht angerechnet.</li>
<li>Unternehmer rügen Mängel nach dem Handelsgesetzbuch — mangels anderer Vereinbarung innerhalb von 12 Monaten nach Lieferung.</li>
</ol>

<h2 id="wie">3. So reklamieren Sie</h2>
<ol>
<li>Per E-Mail an <a href="mailto:{{email}}">{{email}}</a>, telefonisch unter {{phone}} oder schriftlich an {{address}}. Nennen Sie Bestell- oder Rechnungsnummer, beschreiben Sie den Mangel und wann er auftritt, und fügen Sie nach Möglichkeit Fotos oder Video bei.</li>
<li>Bei von uns montierten Geräten führen wir zuerst eine Diagnose vor Ort durch; bei Zubehör und Kleingeräten organisieren wir den Transport zum Service auf unsere Kosten, wenn die Reklamation berechtigt ist.</li>
<li>Den Eingang der Reklamation bestätigen wir schriftlich (E-Mail) mit Datum und gewünschter Abhilfe.</li>
</ol>

<h2 id="abhilfe">4. Abhilfe und Frist</h2>
<ol>
<li>Der Verbraucher kann zunächst <strong>Reparatur oder Austausch</strong> verlangen; wir dürfen die andere Abhilfe wählen, wenn die verlangte unmöglich oder unverhältnismäßig teuer wäre. Reparatur oder Austausch erfolgen in angemessener Frist, kostenlos und ohne erhebliche Unannehmlichkeiten (einschließlich Demontage und Wiedermontage).</li>
<li>Der Verbraucher hat Anspruch auf <strong>Preisminderung oder Rücktritt</strong>, wenn wir den Mangel nicht beheben oder dies verweigern, wenn er wiederholt auftritt, wenn er eine wesentliche Vertragsverletzung darstellt oder wenn offensichtlich ist, dass wir ihn nicht in angemessener Frist beheben.</li>
<li>Wir erledigen die Reklamation innerhalb von <strong>30 Tagen</strong> nach Eingang und stellen eine schriftliche Bestätigung aus. Bei Ablehnung nennen wir die Gründe; der Verbraucher kann sich an eine ADR-Stelle wenden (siehe <a href="/de/streitbeilegung">Streitbeilegung</a>).</li>
<li>Bei Rücktritt erstatten wir auf demselben Zahlungsweg innerhalb von 14 Tagen nach Erhalt der Ware oder des Versandnachweises.</li>
</ol>

<h2 id="montage">5. Reklamation der Montage</h2>
<p>Montagemängel (Undichtigkeit des Kreislaufs, Geräusche durch Befestigung, falsches Gefälle des Kondensatablaufs usw.) reklamieren Sie auf demselben Weg. Ein Serviceeinsatz im Rahmen einer berechtigten Reklamation ist kostenlos; stellt sich heraus, dass weder Montage noch Gerät die Ursache sind (z. B. Stromausfall, verschmutzte Filter), berechnen wir den Einsatz nach der vorab mitgeteilten Preisliste.</p>

<h2 id="garantie">6. Herstellergarantie</h2>
<p>Die Herstellergarantie (i. d. R. 3–5 Jahre, abhängig von zertifizierter Montage und Registrierung) ist eine freiwillige Zusage über das Gesetz hinaus; ihre Bedingungen stehen in der Garantiekarte. Sie schränkt die gesetzlichen Rechte des Verbrauchers gegenüber dem Verkäufer nicht ein.</p>

<p><em>Gültig ab {{updated}}.</em></p>
`,
  },

  shipping: {
    title: 'Versand und Zahlung',
    slug: 'versand-und-zahlung',
    excerpt:
      'Versandarten und Preise, Lieferzeiten, Annahme von Palettenware und verfügbare Zahlungsarten.',
    metaTitle: 'Versand und Zahlung',
    metaDescription:
      'Lieferung von Klimaanlagen und Wärmepumpen in der Slowakei: Kurier, Palette, Abholung und Lieferung mit Montage. Zahlung per Karte, Überweisung oder Nachnahme.',
    bodyHtml:
      review +
      `
<p class="lead">Der Versand wird nach Gewicht und Zustellart berechnet; den genauen Betrag sehen Sie vor der Bestellung im Warenkorb. Aktuelle Tarife:</p>
<!-- slot:shippingTable -->

<h2 id="zeiten">Lieferzeiten</h2>
<ul>
<li><strong>Auf Lager</strong> — Versand innerhalb von 2 Werktagen nach Zahlungseingang (Nachnahme: nach Bestellbestätigung), Zustellung per Kurier meist am nächsten Werktag.</li>
<li><strong>Auf Bestellung</strong> — die voraussichtliche Lieferzeit in Tagen steht beim Produkt und im Warenkorb; nach Terminbestätigung durch den Lieferanten informieren wir Sie per E-Mail.</li>
<li><strong>Lieferung mit Montage</strong> — das Montageteam bringt die Ware am Montagetag; den Termin vereinbaren wir telefonisch innerhalb von 3 Werktagen nach Zahlung.</li>
</ul>

<h2 id="palette">Annahme von Palettenware</h2>
<p>Außengeräte und Ware über 30 kg versenden wir auf Palette. Der Kurier stellt bis zur ersten abschließbaren Tür zu (nicht in Obergeschosse). Prüfen Sie die Verpackung bei Erhalt; Schäden vermerken Sie beim Zusteller und melden sie uns innerhalb von 24 Stunden an <a href="mailto:{{email}}">{{email}}</a> — andernfalls kann eine spätere Transportschadenreklamation abgelehnt werden.</p>

<h2 id="zahlung">Zahlungsarten</h2>
<ul>
<li><strong>Karte online</strong> — Visa, Mastercard, Apple Pay, Google Pay über ein sicheres Zahlungsgateway; ohne Gebühr.</li>
<li><strong>Banküberweisung</strong> — Sie erhalten eine Proforma-Rechnung mit IBAN, Verwendungszweck und QR-Code; die Ware ist bis zum Zahlungseingang reserviert (i. d. R. 3 Werktage).</li>
<li><strong>Nachnahme</strong> — Gebühr {{codFee}}, bis zu einem Bestellwert von {{codMax}}; Zahlung an den Kurier per Karte oder bar.</li>
</ul>
<p>Alle Preise inklusive Mehrwertsteuer. Rechnungen versenden wir elektronisch. Ein ggf. anfallender Recyclingbeitrag wird beim Preis und auf der Rechnung gesondert ausgewiesen.</p>
`,
  },

  withdrawal: {
    title: 'Widerruf',
    slug: 'widerruf',
    excerpt:
      'Belehrung über das 14-tägige Widerrufsrecht des Verbrauchers, Ausnahmen und Widerrufsformular (auch als PDF).',
    metaTitle: 'Widerruf innerhalb von 14 Tagen',
    metaDescription:
      'Belehrung über das Widerrufsrecht bei Fernabsatzverträgen: 14-Tage-Frist, Rücksendung, Erstattung, Ausnahmen und Formular zum Herunterladen.',
    bodyHtml:
      review +
      `
<h2 id="recht">1. Widerrufsrecht</h2>
<p>Als Verbraucher haben Sie das Recht, einen Fernabsatzvertrag <strong>ohne Angabe von Gründen innerhalb von 14 Tagen</strong> zu widerrufen. Die Frist endet 14 Tage nach dem Tag, an dem Sie oder ein von Ihnen benannter Dritter (nicht der Beförderer) die Ware in Besitz genommen haben; bei getrennt gelieferten Waren mit dem letzten Stück. Bei einem Dienstleistungsvertrag (z. B. separat bestellte Montage) läuft die Frist ab Vertragsschluss.</p>
<p>Zur Ausübung informieren Sie uns durch eine eindeutige Erklärung (Brief an {{address}} oder E-Mail an <a href="mailto:{{email}}">{{email}}</a>). Sie können das untenstehende Formular verwenden, das ist jedoch nicht vorgeschrieben. Zur Fristwahrung genügt die rechtzeitige Absendung. Den Eingang bestätigen wir unverzüglich per E-Mail.</p>

<h2 id="folgen">2. Folgen des Widerrufs</h2>
<p>Wir erstatten alle von Ihnen erhaltenen Zahlungen einschließlich der Lieferkosten (mit Ausnahme zusätzlicher Kosten, wenn Sie eine andere als die günstigste Standardlieferung gewählt haben) unverzüglich, spätestens 14 Tage nach Eingang Ihrer Erklärung. Wir verwenden dasselbe Zahlungsmittel wie Sie, sofern nichts anderes vereinbart wurde; Ihnen entstehen keine Gebühren. Wir können die Erstattung verweigern, bis wir die Ware zurückerhalten haben oder Sie den Versand nachgewiesen haben, je nachdem, was früher eintritt.</p>
<p>Senden Sie die Ware spätestens 14 Tage nach Ihrer Erklärung an {{address}} zurück. Die unmittelbaren Rücksendekosten tragen Sie; bei Palettenware (Außengeräte, Wärmepumpen), die nicht per Post zurückgesandt werden kann, schätzen wir 40 – 120 € je nach Gewicht und Entfernung. Auf Wunsch organisieren wir den Transport zum selben Preis.</p>
<p>Sie haften nur für einen Wertverlust, der auf einen zur Prüfung von Beschaffenheit, Eigenschaften und Funktionsweise nicht notwendigen Umgang zurückzuführen ist (z. B. Betrieb einer Split-Klimaanlage mit geöffnetem Kältekreislauf).</p>

<h2 id="ausnahmen">3. Wann kein Widerruf möglich ist</h2>
<ul>
<li>bei einer Leistung (Montage), die mit Ihrer ausdrücklichen Zustimmung vor Fristablauf vollständig erbracht wurde und Sie zur Kenntnis genommen haben, dass das Widerrufsrecht damit erlischt,</li>
<li>bei Waren nach Ihren Vorgaben oder eindeutig personalisiert (z. B. abgelängte Rohrleitungen, atypische Konsolen),</li>
<li>bei Waren, die nach Lieferung untrennbar mit anderen Gütern vermischt wurden (z. B. eingebaute Leitungen),</li>
<li>bei versiegelten Waren, die aus Hygienegründen nicht zur Rückgabe geeignet sind, wenn die Versiegelung entfernt wurde (Filter, hygienische Lüftungskomponenten).</li>
</ul>

<h2 id="formular">4. Muster-Widerrufsformular</h2>
<p>Füllen Sie dieses Formular nur aus, wenn Sie den Vertrag widerrufen möchten. Sie können es als PDF herunterladen und ausdrucken oder den Text in eine E-Mail kopieren.</p>
<!-- slot:withdrawalForm -->
`,
  },

  cookies: {
    title: 'Cookie-Richtlinie',
    slug: 'cookies',
    excerpt: 'Welche Cookies wir verwenden, wozu, wie lange und wie Sie Ihre Entscheidung ändern.',
    metaTitle: 'Cookie-Richtlinie',
    metaDescription:
      'Übersicht der Cookies und ähnlichen Technologien auf dieser Website: Name, Zweck, Anbieter und Laufzeit. Ihre Einwilligung können Sie jederzeit ändern.',
    bodyHtml:
      review +
      `
<p class="lead">Cookies sind kleine Textdateien, die Ihr Browser beim Besuch einer Website speichert. Wir nutzen sie, damit der Shop funktioniert (Warenkorb, Sprache, Zahlung), und — nur mit Ihrer Einwilligung — für anonyme Statistik und Werbemessung. Die Einwilligung holen wir vorab im Cookie-Banner ein; bis Sie entscheiden, wird kein Analyse- oder Marketingtool geladen.</p>
<!-- slot:cmpButton -->

<h2 id="kategorien">Kategorien</h2>
<ul>
<li><strong>Notwendig</strong> — ohne sie funktioniert der Shop nicht; keine Einwilligung erforderlich (Ausnahme für unbedingt erforderliche Cookies).</li>
<li><strong>Funktional</strong> — zusätzlicher Komfort (z. B. eingebettete Karten). Derzeit verwenden wir hier keine Drittanbieter-Cookies.</li>
<li><strong>Analyse</strong> — Google Analytics 4 mit IP-Anonymisierung und Consent Mode v2; wird erst nach Einwilligung geladen.</li>
<li><strong>Marketing</strong> — Google-Ads-Konversionsmessung; wird erst nach Einwilligung geladen.</li>
</ul>

<h2 id="liste">Liste der Cookies und Speicher</h2>
<p>Die Tabelle wird direkt aus der Konfiguration der Website erzeugt und ist daher immer aktuell.</p>
<!-- slot:cookieTable -->

<h2 id="aendern">Entscheidung ändern</h2>
<p>Klicken Sie auf <em>Cookie-Einstellungen</em> in der Fußzeile jeder Seite oder auf die Schaltfläche oben. Die Einwilligung gilt 12 Monate oder bis zur Änderung dieser Richtlinie (Version {{policyVersion}}); danach erscheint das Banner erneut. Cookies können Sie auch jederzeit im Browser löschen — notwendige Cookies werden beim nächsten Besuch neu gesetzt.</p>

<h2 id="nachweis">Einwilligungsnachweis</h2>
<p>Ihre Entscheidung speichern wir im Cookie <code>karpan_consent</code> und in einem internen Protokoll (anonyme Kennung, Kategorien, Richtlinienversion, Zeitpunkt, Einweg-Hash der IP-Adresse mit Tagesschlüssel). Das Protokoll dient ausschließlich dem Nachweis der Einwilligung nach Art. 7 Abs. 1 DSGVO und wird 3 Jahre aufbewahrt.</p>
`,
  },

  accessibility: {
    title: 'Erklärung zur Barrierefreiheit',
    slug: 'barrierefreiheitserklaerung',
    excerpt:
      'Verpflichtung von {{legalName}} zur Barrierefreiheit nach WCAG 2.1 AA und EN 301 549, Konformitätsstatus, bekannte Einschränkungen und Kontakt zur Meldung von Barrieren.',
    metaTitle: 'Erklärung zur Barrierefreiheit',
    metaDescription:
      'Barrierefreiheitserklärung des Onlineshops nach dem Europäischen Barrierefreiheitsgesetz (EAA): Konformität mit WCAG 2.1 AA, bekannte Mängel und Feedback-Kontakt.',
    bodyHtml:
      review +
      `
<p class="lead">{{legalName}} verpflichtet sich, diesen Onlineshop gemäß dem slowakischen Gesetz Nr. 351/2022 Slg. zur Umsetzung der Richtlinie (EU) 2019/882 (Europäischer Rechtsakt zur Barrierefreiheit) barrierefrei zugänglich zu machen. Diese Erklärung gilt für die Website auf dieser Domain einschließlich Kasse und Kunden-E-Mails.</p>

<h2 id="status">Konformitätsstatus</h2>
<p>Die Website ist <strong>teilweise konform</strong> mit der harmonisierten Norm EN 301 549 (v3.2.1), die für Webinhalte auf WCAG 2.1 Stufe AA verweist. Der Status beruht auf einem internen Audit (automatisierte axe-core-Tests aller Kernseiten ohne kritische Fehler sowie vollständiger Durchlauf des Kaufprozesses mit Tastatur und Screenreader) vom {{updated}}.</p>

<h2 id="massnahmen">Was wir für Barrierefreiheit tun</h2>
<ul>
<li>der gesamte Kauf von der Produktwahl bis zur Bestellbestätigung ist allein mit der Tastatur und sichtbarem Fokus möglich;</li>
<li>Textkontrast mindestens 4,5 : 1, Bedienelemente 3 : 1;</li>
<li>Formulare haben zugeordnete Beschriftungen; Fehlermeldungen erklären die Korrektur und werden Screenreadern angesagt;</li>
<li>modale Dialoge halten den Fokus, schließen mit Esc und geben den Fokus zurück;</li>
<li>die Website funktioniert bei 200 % Zoom und auf Mobilgeräten ohne horizontales Scrollen;</li>
<li>wir respektieren die Einstellung für reduzierte Bewegung;</li>
<li>kein CAPTCHA — der Botschutz ist für Nutzer unsichtbar.</li>
</ul>

<h2 id="einschraenkungen">Bekannte Einschränkungen</h2>
<ul>
<li>Einige Herstellerdokumente (Energielabels, Produktdatenblätter, PDF-Anleitungen) stammen von Dritten und sind möglicherweise nicht vollständig barrierefrei. Auf Anfrage stellen wir ihre Inhalte in zugänglicher Form bereit.</li>
<li>Das Kartenzahlungsfenster stellt ein externes Zahlungsgateway bereit; wir beobachten dessen Barrierefreiheit, können sie aber nicht direkt beeinflussen. Alternativen sind Überweisung oder Nachnahme.</li>
</ul>

<h2 id="kontakt">Feedback und Kontakt</h2>
<p>Wenn Sie auf eine Barriere stoßen oder Informationen in anderer Form benötigen, schreiben Sie an <a href="mailto:{{email}}">{{email}}</a> oder rufen Sie {{phone}} an (Montag – Freitag 8:00 – 17:00 Uhr). Wir antworten innerhalb von 5 Werktagen und beseitigen die Barriere schnellstmöglich.</p>

<h2 id="durchsetzung">Durchsetzungsverfahren</h2>
<p>Sind Sie mit unserer Antwort nicht zufrieden, können Sie sich an die Marktüberwachungsbehörde für die Barrierefreiheit von Produkten und Dienstleistungen nach Gesetz Nr. 351/2022 Slg. wenden: {{supervisor}}.</p>

<p><em>Diese Erklärung wurde zuletzt am {{updated}} aktualisiert.</em></p>
`,
  },

  disputes: {
    title: 'Streitbeilegung',
    slug: 'streitbeilegung',
    excerpt:
      'Was tun bei Unzufriedenheit: Abhilfeersuchen, alternative Streitbeilegung (ADR) und zuständige Stellen.',
    metaTitle: 'Streitbeilegung und ADR',
    metaDescription:
      'Verbraucherinformation zur alternativen Streitbeilegung nach dem slowakischen Gesetz Nr. 391/2015 Slg., ADR-Stellen und Aufsichtsbehörde.',
    bodyHtml:
      review +
      `
<h2 id="abhilfe">1. Sprechen Sie uns zuerst an</h2>
<p>Sind Sie mit der Abwicklung Ihrer Bestellung oder Reklamation unzufrieden, schreiben Sie an <a href="mailto:{{email}}">{{email}}</a> oder rufen Sie {{phone}} an. Die meisten Fälle lösen wir direkt; auf Abhilfeersuchen antworten wir spätestens innerhalb von 30 Tagen.</p>

<h2 id="adr">2. Alternative Streitbeilegung (ADR)</h2>
<p>Halten Sie unsere Antwort für unzureichend oder antworten wir nicht innerhalb von 30 Tagen, können Sie als Verbraucher einen Antrag auf alternative Streitbeilegung nach Gesetz Nr. 391/2015 Slg. stellen. Zuständig ist insbesondere:</p>
<ul>
<li><strong>Slowakische Handelsinspektion (SOI)</strong>, Zentralinspektorat, Abteilung für internationale Beziehungen und ADR, Bajkalská 21/A, 827 99 Bratislava 27, E-Mail <a href="mailto:ars@soi.sk">ars@soi.sk</a>, <a href="https://www.soi.sk" rel="noopener">www.soi.sk</a>,</li>
<li>oder eine andere befugte juristische Person aus dem ADR-Verzeichnis des slowakischen Wirtschaftsministeriums (<a href="https://www.mhsr.sk" rel="noopener">www.mhsr.sk</a>).</li>
</ul>
<p>Der Antrag kann schriftlich, elektronisch oder mündlich zu Protokoll gestellt werden; ADR ist für Verbraucher kostenlos (eine Stelle darf höchstens 5 € verlangen). Er kann innerhalb eines Jahres nach Ablehnung des Abhilfeersuchens oder Ablauf der Antwortfrist gestellt werden.</p>

<h2 id="odr">3. Online-Streitbeilegung</h2>
<p>Die europäische Plattform zur Online-Streitbeilegung (OS) wurde durch die Verordnung (EU) 2024/3228 aufgehoben und ist seit dem 20. Juli 2025 nicht mehr in Betrieb. Grenzüberschreitende Streitigkeiten mit Käufern aus anderen EU-Mitgliedstaaten bearbeiten die ADR-Stellen in Zusammenarbeit mit dem Netz der Europäischen Verbraucherzentren (<a href="https://esc-sr.sk" rel="noopener">Europäisches Verbraucherzentrum in der Slowakei</a>).</p>

<h2 id="gericht">4. Gericht</h2>
<p>Das Recht, ein Gericht anzurufen, bleibt von der ADR unberührt. Für Verbraucherstreitigkeiten ist das Gericht am Wohnsitz des Verbrauchers in der Slowakischen Republik zuständig.</p>

<h2 id="aufsicht">5. Aufsichtsbehörde</h2>
<p>{{supervisor}}. Die Datenschutzaufsicht führt das Amt für den Schutz personenbezogener Daten der Slowakischen Republik, Hraničná 12, 820 07 Bratislava.</p>
`,
  },
};
