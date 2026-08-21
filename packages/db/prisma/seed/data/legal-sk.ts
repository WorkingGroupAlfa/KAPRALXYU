/**
 * Slovak legal texts (primary language of the contract). Tokens in double braces are replaced at
 * render time from admin Settings (company identity) — see apps/web/src/lib/legal/render.ts.
 * `<!-- slot:name -->` comments are replaced by live components (cookie table, forms, tariffs).
 * REVIEW: legal — have a Slovak lawyer read every page before launch.
 */
import type { LegalTexts } from './legal.js';

export const legalSk: LegalTexts = {
  terms: {
    title: 'Obchodné podmienky',
    slug: 'obchodne-podmienky',
    excerpt:
      'Všeobecné obchodné podmienky internetového obchodu {{legalName}} pre predaj tovaru a poskytovanie montážnych služieb.',
    metaTitle: 'Obchodné podmienky',
    metaDescription:
      'Všeobecné obchodné podmienky {{legalName}}: objednávka, ceny, dodanie, montáž, platba, zodpovednosť za vady, odstúpenie od zmluvy a riešenie sporov.',
    bodyHtml: `
<p class="lead">Tieto všeobecné obchodné podmienky (ďalej „VOP“) upravujú práva a povinnosti medzi predávajúcim a kupujúcim pri kúpe tovaru a objednávaní služieb prostredníctvom internetového obchodu prevádzkovaného na tejto doméne (ďalej „obchod“).</p>

<h2 id="predavajuci">1. Predávajúci</h2>
<p><strong>{{legalName}}</strong>, so sídlom {{address}}, IČO {{ico}}, DIČ {{dic}}, IČ DPH {{icDph}}, zapísaná v {{registry}} (ďalej „predávajúci“ alebo „my“).<br>E-mail: <a href="mailto:{{email}}">{{email}}</a> · Telefón: {{phone}} · Prevádzkové hodiny: pondelok – piatok 8:00 – 17:00.</p>
<p>Orgán dozoru: {{supervisor}}.</p>

<h2 id="pojmy">2. Vymedzenie pojmov</h2>
<ul>
<li><strong>Spotrebiteľ</strong> je fyzická osoba, ktorá pri uzatváraní zmluvy nekoná v rámci svojej podnikateľskej činnosti, zamestnania alebo povolania (§ 2 písm. a) zákona č. 108/2024 Z. z. o ochrane spotrebiteľa).</li>
<li><strong>Podnikateľ</strong> je kupujúci, ktorý pri objednávke uvedie IČO alebo IČ DPH; na neho sa nevzťahujú ustanovenia určené výlučne spotrebiteľom (najmä právo odstúpiť od zmluvy bez udania dôvodu do 14 dní).</li>
<li><strong>Tovar</strong> sú klimatizácie, tepelné čerpadlá, vykurovacie zariadenia, rekuperačné jednotky, ohrievače vody a príslušenstvo ponúkané v obchode.</li>
<li><strong>Služba</strong> je najmä montáž, uvedenie do prevádzky, servis a s tým súvisiace práce objednané spolu s tovarom alebo samostatne.</li>
</ul>

<h2 id="objednavka">3. Objednávka a uzavretie zmluvy</h2>
<ol>
<li>Prezentácia tovaru v obchode je výzvou na predloženie ponuky. Kupujúci vytvorí objednávku vložením tovaru do košíka, vyplnením údajov a stlačením tlačidla <em>Objednať s povinnosťou platby</em>.</li>
<li>Pred odoslaním objednávky má kupujúci možnosť skontrolovať a zmeniť všetky zadané údaje. Odoslaním objednávky kupujúci potvrdzuje, že sa oboznámil s týmito VOP, s informáciou o práve odstúpiť od zmluvy a so zásadami ochrany osobných údajov.</li>
<li>Prijatie objednávky potvrdíme automatickým e-mailom s číslom objednávky. Kúpna zmluva je uzavretá doručením tohto potvrdenia. Pri tovare na objednávku alebo pri montáži môžeme pred uzavretím zmluvy overiť dostupnosť a technické podmienky; v takom prípade je zmluva uzavretá až našim výslovným potvrdením.</li>
<li>Zmluva sa uzatvára v slovenskom jazyku; jej anglická alebo nemecká verzia je informatívna a v prípade rozporu má prednosť slovenské znenie. Znenie zmluvy (objednávka + VOP) archivujeme a kupujúcemu je zaslané e-mailom.</li>
</ol>

<h2 id="ceny">4. Ceny a zľavy</h2>
<ol>
<li>Všetky ceny sú uvedené v eurách vrátane DPH v sadzbe platnej v čase objednávky (základná sadzba na Slovensku 23 %). Podnikateľ si môže prepnúť zobrazenie cien bez DPH; rozhodujúca je cena uvedená v košíku a v potvrdení objednávky.</li>
<li>Cena tovaru nezahŕňa dopravu, montáž ani recyklačný poplatok, pokiaľ nie sú uvedené osobitne v košíku. Recyklačný poplatok (príspevok na nakladanie s elektroodpadom) uvádzame samostatným riadkom.</li>
<li>Pri oznámení zľavy uvádzame aj najnižšiu cenu, za ktorú sme tovar predávali počas 30 dní pred zľavou (§ 7 zákona č. 108/2024 Z. z.).</li>
<li>Zjavne chybná cena (napr. rádovo nižšia ako obvyklá cena rovnakého tovaru) nezakladá povinnosť predať tovar za túto cenu; o chybe kupujúceho bezodkladne informujeme a umožníme mu objednávku zrušiť.</li>
</ol>

<h2 id="platba">5. Platobné podmienky</h2>
<p>Ponúkame tieto spôsoby platby (dostupnosť závisí od hodnoty a zloženia objednávky):</p>
<ul>
<li><strong>Platobná karta online</strong> (Visa, Mastercard, Apple Pay, Google Pay) — platba prebieha u poskytovateľa platobnej brány; údaje o karte nemáme k dispozícii.</li>
<li><strong>Bankový prevod</strong> na základe zálohovej faktúry s variabilným symbolom; tovar rezervujeme na 30 minút po vytvorení objednávky a následne do pripísania platby (spravidla 3 pracovné dni), potom môžeme objednávku zrušiť.</li>
<li><strong>Dobierka</strong> — platba pri prevzatí za poplatok uvedený v košíku; dostupná do maximálnej hodnoty objednávky uvedenej v pokladni.</li>
</ul>
<p>Daňový doklad vystavíme po zaplatení a zašleme elektronicky na e-mail uvedený v objednávke; kupujúci s tým súhlasí.</p>

<h2 id="dodanie">6. Dodanie tovaru</h2>
<ol>
<li>Tovar dodávame na území Slovenskej republiky. Dodanie do iných členských štátov EÚ je možné na základe individuálnej dohody; DPH sa v takom prípade uplatní podľa pravidiel štátu určenia.</li>
<li>Dodacia lehota je uvedená pri každom produkte („skladom“, počet dní) a v košíku. Pri tovare skladom expedujeme spravidla do 2 pracovných dní od pripísania platby (pri dobierke od potvrdenia objednávky). Ak nemôžeme dodať v dohodnutej lehote, informujeme kupujúceho a dohodneme náhradný termín; spotrebiteľ má právo od zmluvy odstúpiť, ak nový termín neprijme.</li>
<li>Spôsoby dopravy a ceny sú uvedené na stránke <a href="/doprava-a-platba">Doprava a platba</a> a v košíku pred odoslaním objednávky. Vonkajšie jednotky a zariadenia nad 30 kg dodávame na palete kuriérom s výnosom k prvým uzamykateľným dverám.</li>
<li>Kupujúci je povinný tovar pri prevzatí skontrolovať; zjavné poškodenie obalu je potrebné zapísať do prepravného protokolu a oznámiť nám do 24 hodín. Nebezpečenstvo škody na tovare prechádza na kupujúceho prevzatím tovaru.</li>
</ol>

<h2 id="montaz">7. Montáž a chladivá (F-plyny)</h2>
<ol>
<li>Klimatizácie a tepelné čerpadlá typu split sú predplnené fluórovanými skleníkovými plynmi. Podľa nariadenia (EÚ) 2024/573 ich smie inštalovať len certifikovaná osoba. Preto pri objednávke takéhoto tovaru musí kupujúci zvoliť jednu z možností: (a) montáž od nás, (b) uvedenie čísla certifikátu vlastného montážnika, alebo (c) potvrdenie, že sám je certifikovanou spoločnosťou. Bez tejto voľby nie je možné objednávku dokončiť.</li>
<li>Montáž je samostatná služba s cenou podľa cenníka v košíku (základná montáž zahŕňa uvedenú dĺžku potrubia; ďalšie metre, práca vo výške a čerpadlo kondenzátu sa účtujú osobitne). Termín montáže dohodneme telefonicky do 3 pracovných dní od zaplatenia; montáž vykonávame v servisnej zóne uvedenej na stránke <a href="/montaz">Montáž</a>.</li>
<li>Kupujúci zabezpečí prístup k miestu montáže, elektrickú prípojku podľa technických požiadaviek zariadenia a súhlas vlastníka nehnuteľnosti (napr. správcu bytového domu) s umiestnením vonkajšej jednotky. Nadprácu vyvolanú stavom miesta montáže (napr. prierazy železobetónom) účtujeme po odsúhlasení kupujúcim.</li>
<li>Ak spotrebiteľ požiada o začatie poskytovania služby pred uplynutím lehoty na odstúpenie od zmluvy a služba bola úplne poskytnutá, stráca právo odstúpiť od zmluvy o službe (§ 19 ods. 1 písm. a) zákona č. 108/2024 Z. z.). Právo vrátiť tovar do 14 dní tým nie je dotknuté, s výnimkou tovaru, ktorý bol pri montáži neoddeliteľne zmiešaný s inou vecou alebo bol otvorený chladiaci okruh.</li>
</ol>

<h2 id="vady">8. Zodpovednosť za vady a záruka</h2>
<ol>
<li>Predávajúci zodpovedá spotrebiteľovi za vady, ktoré má tovar pri prevzatí a ktoré sa prejavia do <strong>dvoch rokov</strong> od prevzatia (§ 619 a nasl. Občianskeho zákonníka v znení účinnom od 1. 7. 2024). Vada, ktorá sa prejaví do 12 mesiacov od prevzatia, sa považuje za vadu existujúcu pri prevzatí, ak sa nepreukáže opak.</li>
<li>Podrobný postup uplatnenia práv zo zodpovednosti za vady, lehoty a spôsob vybavenia upravuje náš <a href="/reklamacny-poriadok">Reklamačný poriadok</a>.</li>
<li>Výrobcovia poskytujú nad rámec zákona komerčnú záruku (spravidla 3 – 5 rokov pri montáži certifikovanou firmou a registrácii zariadenia). Podmienky komerčnej záruky sú uvedené v záručnom liste alebo na karte produktu a nezužujú zákonné práva spotrebiteľa.</li>
<li>Pri kúpe podnikateľom platí zodpovednosť za vady podľa Obchodného zákonníka; lehota na uplatnenie vád je 12 mesiacov, ak nie je dohodnuté inak.</li>
</ol>

<h2 id="odstupenie">9. Odstúpenie od zmluvy</h2>
<p>Spotrebiteľ má právo odstúpiť od zmluvy uzavretej na diaľku bez uvedenia dôvodu do <strong>14 dní</strong> od prevzatia tovaru. Podrobné poučenie, výnimky (napr. tovar zhotovený na mieru, otvorený chladiaci okruh, úplne poskytnutá služba) a formulár na odstúpenie sú na stránke <a href="/odstupenie-od-zmluvy">Odstúpenie od zmluvy</a>.</p>

<h2 id="udaje">10. Ochrana osobných údajov</h2>
<p>Osobné údaje spracúvame v súlade s nariadením (EÚ) 2016/679 (GDPR) a zákonom č. 18/2018 Z. z. Podrobnosti o účeloch, právnych základoch, príjemcoch a právach dotknutých osôb sú v dokumente <a href="/ochrana-osobnych-udajov">Ochrana osobných údajov</a>.</p>

<h2 id="spory">11. Alternatívne riešenie sporov</h2>
<p>Spotrebiteľ má právo obrátiť sa na predávajúceho so žiadosťou o nápravu (<a href="mailto:{{email}}">{{email}}</a>), ak nie je spokojný so spôsobom vybavenia reklamácie alebo sa domnieva, že sme porušili jeho práva. Ak žiadosť zamietneme alebo na ňu do 30 dní neodpovieme, má spotrebiteľ právo podať návrh na začatie alternatívneho riešenia sporu subjektu ARS podľa zákona č. 391/2015 Z. z. — najmä Slovenskej obchodnej inšpekcii (<a href="https://www.soi.sk" rel="noopener">www.soi.sk</a>) alebo inému oprávnenému subjektu zo zoznamu Ministerstva hospodárstva SR. Viac na stránke <a href="/riesenie-sporov">Riešenie sporov</a>.</p>

<h2 id="zaverecne">12. Záverečné ustanovenia</h2>
<ol>
<li>Vzťahy neupravené týmito VOP sa riadia právnym poriadkom Slovenskej republiky, najmä Občianskym zákonníkom, zákonom č. 108/2024 Z. z. o ochrane spotrebiteľa a zákonom č. 22/2004 Z. z. o elektronickom obchode. Voľba práva nezbavuje spotrebiteľa ochrany podľa práva štátu jeho obvyklého pobytu.</li>
<li>Tieto VOP sú platné a účinné od {{updated}}. Predávajúci si vyhradzuje právo VOP zmeniť; pre kupujúceho platí znenie účinné v deň odoslania objednávky, ktoré mu bolo zaslané v potvrdení.</li>
<li>Kupujúci sa môže obrátiť aj na orgán dozoru: {{supervisor}}.</li>
</ol>
`,
  },

  privacy: {
    title: 'Ochrana osobných údajov',
    slug: 'ochrana-osobnych-udajov',
    excerpt:
      'Ako {{legalName}} spracúva osobné údaje zákazníkov a návštevníkov: účely, právne základy, príjemcovia, doba uchovávania a vaše práva.',
    metaTitle: 'Ochrana osobných údajov',
    metaDescription:
      'Informácie o spracúvaní osobných údajov podľa GDPR: prevádzkovateľ, účely, právne základy, doba uchovávania, príjemcovia a práva dotknutej osoby vrátane formulára na ich uplatnenie.',
    bodyHtml: `
<p class="lead">Tento dokument vysvetľuje, aké osobné údaje spracúvame, prečo, ako dlho a aké máte práva. Spracúvanie prebieha podľa nariadenia (EÚ) 2016/679 (GDPR) a zákona č. 18/2018 Z. z. o ochrane osobných údajov.</p>

<h2 id="prevadzkovatel">1. Prevádzkovateľ</h2>
<p><strong>{{legalName}}</strong>, {{address}}, IČO {{ico}}, e-mail <a href="mailto:{{email}}">{{email}}</a>, telefón {{phone}}. Zodpovednú osobu (DPO) sme nevymenovali, pretože nám táto povinnosť nevzniká; vo veciach ochrany údajov nás kontaktujte na uvedenom e-maile.</p>

<h2 id="ucely">2. Účely, právne základy a doba uchovávania</h2>
<div class="table-wrap"><table>
<thead><tr><th>Účel</th><th>Údaje</th><th>Právny základ</th><th>Doba uchovávania</th></tr></thead>
<tbody>
<tr><td>Vybavenie objednávky, dodanie a montáž</td><td>meno, adresa, e-mail, telefón, údaje o objednávke, IČO/DIČ pri podnikateľoch</td><td>plnenie zmluvy (čl. 6 ods. 1 písm. b) GDPR)</td><td>počas trvania zmluvy a záručnej doby, najviac 5 rokov od dodania</td></tr>
<tr><td>Účtovníctvo a dane</td><td>fakturačné údaje, doklady o platbe</td><td>zákonná povinnosť (čl. 6 ods. 1 písm. c) GDPR; zákon o účtovníctve, zákon o DPH)</td><td>10 rokov od konca účtovného roka</td></tr>
<tr><td>Vybavenie reklamácie a odstúpenia od zmluvy</td><td>kontaktné údaje, údaje o objednávke, opis vady</td><td>zákonná povinnosť a plnenie zmluvy</td><td>3 roky od vybavenia</td></tr>
<tr><td>Nezáväzný dopyt, výpočet výkonu, žiadosť o montáž</td><td>meno, telefón, e-mail, údaje o priestore</td><td>predzmluvné opatrenia na vašu žiadosť (čl. 6 ods. 1 písm. b))</td><td>12 mesiacov od poslednej komunikácie</td></tr>
<tr><td>Upozornenie na naskladnenie</td><td>e-mail</td><td>súhlas (čl. 6 ods. 1 písm. a))</td><td>do odoslania upozornenia alebo odvolania súhlasu, najviac 12 mesiacov</td></tr>
<tr><td>Preukázanie plnenia povinností (rezervácia, súhlas s cookies, F-plyny)</td><td>technické záznamy, verzia zásad, čas rozhodnutia, hash IP</td><td>oprávnený záujem (čl. 6 ods. 1 písm. f)) — dokázateľnosť súhlasu a súlad s nariadením o F-plynoch</td><td>3 roky, záznamy podľa nariadenia o F-plynoch 5 rokov</td></tr>
<tr><td>Bezpečnosť a prevencia podvodov</td><td>IP adresa, technické údaje prehliadača, záznamy o prístupe</td><td>oprávnený záujem (čl. 6 ods. 1 písm. f))</td><td>90 dní</td></tr>
<tr><td>Analytika a marketing (Google Analytics 4, Google Ads)</td><td>identifikátory cookies, údaje o správaní na stránke</td><td>súhlas (§ 109 ods. 8 zákona č. 452/2021 Z. z. a čl. 6 ods. 1 písm. a) GDPR)</td><td>podľa <a href="/cookies">zásad cookies</a>, najviac 24 mesiacov</td></tr>
</tbody></table></div>
<p>Poskytnutie údajov potrebných na uzavretie zmluvy je zmluvnou požiadavkou; bez nich objednávku nedokážeme vybaviť. Ostatné údaje poskytujete dobrovoľne.</p>

<h2 id="prijemcovia">3. Príjemcovia údajov</h2>
<ul>
<li>prepravcovia a montážni technici (v rozsahu potrebnom na doručenie a montáž),</li>
<li>poskytovateľ platobnej brány (Stripe Payments Europe, Ltd., Írsko) — spracúva údaje o platbe ako samostatný prevádzkovateľ,</li>
<li>banka pri platbe prevodom,</li>
<li>poskytovateľ hostingu, e-mailových služieb a IT podpory (sprostredkovatelia viazaní zmluvou podľa čl. 28 GDPR),</li>
<li>účtovná spoločnosť a daňový poradca,</li>
<li>Google Ireland Ltd. — iba pri udelení súhlasu s analytickými alebo marketingovými cookies,</li>
<li>orgány verejnej moci, ak nám to ukladá zákon.</li>
</ul>
<p>Údaje neprenášame do tretích krajín mimo EÚ/EHP s výnimkou služieb Google, kde je prenos zabezpečený rozhodnutím Komisie o primeranosti (EU-US Data Privacy Framework) a štandardnými zmluvnými doložkami.</p>

<h2 id="prava">4. Vaše práva</h2>
<p>Máte právo na <strong>prístup</strong> k údajom (čl. 15), na ich <strong>opravu</strong> (čl. 16), <strong>vymazanie</strong> (čl. 17), <strong>obmedzenie spracúvania</strong> (čl. 18), na <strong>prenosnosť</strong> (čl. 20), právo <strong>namietať</strong> proti spracúvaniu na základe oprávneného záujmu (čl. 21) a právo <strong>kedykoľvek odvolať súhlas</strong> bez vplyvu na zákonnosť predchádzajúceho spracúvania. Žiadosť vybavíme do jedného mesiaca; pri zložitých žiadostiach môžeme lehotu predĺžiť o ďalšie dva mesiace, o čom vás informujeme.</p>
<p>Ak sa domnievate, že spracúvanie porušuje právne predpisy, máte právo podať sťažnosť dozornému orgánu: <strong>Úrad na ochranu osobných údajov Slovenskej republiky</strong>, Hraničná 12, 820 07 Bratislava 27, <a href="https://dataprotection.gov.sk" rel="noopener">dataprotection.gov.sk</a>.</p>

<h3 id="ziadost">Uplatniť práva online</h3>
<p>Žiadosť môžete poslať e-mailom na <a href="mailto:{{email}}">{{email}}</a> alebo cez tento formulár. Pre overenie totožnosti vás môžeme požiadať o doplňujúce informácie (napr. číslo objednávky).</p>
<!-- slot:dataRequestForm -->

<h2 id="cookies">5. Cookies a podobné technológie</h2>
<p>Používame vlastný nástroj na správu súhlasu. Nevyhnutné cookies fungujú bez súhlasu; analytické a marketingové iba po vašom rozhodnutí v cookie lište. Úplný zoznam s účelom a životnosťou je v <a href="/cookies">Zásadách používania cookies</a>, kde môžete rozhodnutie kedykoľvek zmeniť.</p>

<h2 id="rozhodovanie">6. Automatizované rozhodovanie a profilovanie</h2>
<p>Nevykonávame automatizované rozhodovanie s právnymi účinkami. Odporúčania produktov (napr. výpočet výkonu) vychádzajú výlučne z údajov, ktoré zadáte, a slúžia len na informáciu.</p>

<h2 id="zmeny">7. Zmeny tohto dokumentu</h2>
<p>Verzia {{policyVersion}}, účinná od {{updated}}. Pri podstatnej zmene vás upozorníme na webe a znova si vyžiadame súhlas s cookies, ak sa ho zmena týka.</p>
`,
  },

  complaints: {
    title: 'Reklamačný poriadok',
    slug: 'reklamacny-poriadok',
    excerpt: 'Ako uplatniť reklamáciu tovaru alebo montáže, v akých lehotách a ako ju vybavíme.',
    metaTitle: 'Reklamačný poriadok',
    metaDescription:
      'Reklamačný poriadok {{legalName}}: zodpovednosť za vady do 2 rokov, spôsob uplatnenia reklamácie, lehota 30 dní, náhradné plnenie, vrátenie peňazí a reklamácia montáže.',
    bodyHtml: `
<p class="lead">Tento reklamačný poriadok upravuje postup pri uplatňovaní práv zo zodpovednosti za vady tovaru a služieb zakúpených u {{legalName}} (ďalej „predávajúci“). Vydaný je v súlade s Občianskym zákonníkom v znení účinnom od 1. 7. 2024 a zákonom č. 108/2024 Z. z. o ochrane spotrebiteľa.</p>

<h2 id="rozsah">1. Za čo zodpovedáme</h2>
<ol>
<li>Zodpovedáme za to, že tovar má v čase dodania dohodnuté vlastnosti (množstvo, akosť, funkčnosť, kompatibilita, príslušenstvo a návod) a vlastnosti obvyklé pre tovar rovnakého druhu, ktoré môže kupujúci rozumne očakávať vzhľadom na povahu tovaru a verejné vyhlásenia výrobcu (napr. energetický štítok, informačný list).</li>
<li>Pri montáži zodpovedáme aj za vady spôsobené nesprávnou inštaláciou vykonanou nami alebo pod našou zodpovednosťou.</li>
<li>Nezodpovedáme za vady spôsobené bežným opotrebením, mechanickým poškodením, nesprávnou obsluhou v rozpore s návodom, zanedbanou údržbou (napr. nečistené filtre), zásahom neoprávnenej osoby do chladiaceho okruhu, nevhodnou elektrickou inštaláciou ani vyššou mocou.</li>
</ol>

<h2 id="lehoty">2. Lehoty</h2>
<ol>
<li>Spotrebiteľ môže vytknúť vadu, ktorá sa prejaví do <strong>2 rokov</strong> od prevzatia tovaru. Pri použitom tovare možno dohodnúť lehotu najmenej 1 rok.</li>
<li>Vada, ktorá sa prejaví do 12 mesiacov od prevzatia, sa považuje za existujúcu pri prevzatí, ak nepreukážeme opak alebo to nevylučuje povaha veci či vady.</li>
<li>Vadu treba vytknúť bez zbytočného odkladu po jej zistení, najneskôr do uplynutia lehoty podľa bodu 1. Čas od vytknutia vady do jej odstránenia sa do lehoty nezapočítava.</li>
<li>Podnikateľ uplatňuje vady podľa Obchodného zákonníka; ak nie je dohodnuté inak, do 12 mesiacov od dodania.</li>
</ol>

<h2 id="uplatnenie">3. Ako reklamáciu uplatniť</h2>
<ol>
<li>E-mailom na <a href="mailto:{{email}}">{{email}}</a>, telefonicky na {{phone}} alebo písomne na adresu {{address}}. Uveďte číslo objednávky alebo faktúry, opis vady, kedy a ako sa prejavuje, a priložte fotografie alebo video, ak je to možné.</li>
<li>Pri zariadeniach s montážou od nás najprv vykonáme diagnostiku na mieste; pri príslušenstve a menších zariadeniach zabezpečíme prepravu do servisu na naše náklady, ak je reklamácia oprávnená.</li>
<li>Prijatie reklamácie potvrdíme písomne (e-mailom) s uvedením dátumu uplatnenia a požadovaného spôsobu vybavenia.</li>
</ol>

<h2 id="vybavenie">4. Spôsob a lehota vybavenia</h2>
<ol>
<li>Spotrebiteľ má právo najprv požadovať <strong>opravu alebo výmenu</strong> tovaru; predávajúci môže zvoliť druhý spôsob, ak by prvý bol nemožný alebo neprimerane nákladný. Oprava alebo výmena sa vykoná v primeranej lehote, bezplatne a bez závažných ťažkostí pre spotrebiteľa (vrátane demontáže a opätovnej montáže).</li>
<li>Spotrebiteľ má právo na <strong>primeranú zľavu z ceny alebo odstúpenie od zmluvy</strong>, ak sme vadu neodstránili alebo odmietli odstrániť, ak sa vada prejaví opakovane, ak je vada podstatným porušením zmluvy alebo ak je zrejmé, že vadu neodstránime v primeranej lehote.</li>
<li>Reklamáciu vybavíme najneskôr do <strong>30 dní</strong> od jej uplatnenia; o vybavení vydáme písomný doklad. Ak reklamáciu neuznáme, uvedieme dôvody; spotrebiteľ sa môže obrátiť na subjekt alternatívneho riešenia sporov (pozri <a href="/riesenie-sporov">Riešenie sporov</a>).</li>
<li>Peniaze pri odstúpení vrátime rovnakým spôsobom, akým bola vykonaná platba, do 14 dní od doručenia vráteného tovaru alebo preukázania jeho odoslania.</li>
</ol>

<h2 id="montaz">5. Reklamácia montáže</h2>
<p>Vady montáže (netesnosť okruhu, hluk spôsobený uchytením, nesprávne vyspádovanie kondenzátu a pod.) uplatnite rovnakým postupom. Servisný výjazd v rámci oprávnenej reklamácie je bezplatný; ak sa preukáže, že príčinou nie je vada montáže ani zariadenia (napr. výpadok elektriny, znečistené filtre), účtujeme výjazd podľa cenníka, s ktorým vás vopred oboznámime.</p>

<h2 id="komercna">6. Komerčná záruka výrobcu</h2>
<p>Komerčná záruka výrobcu (spravidla 3 – 5 rokov, podmienená certifikovanou montážou a registráciou zariadenia) je dobrovoľným záväzkom výrobcu nad rámec zákona a jej podmienky sú uvedené v záručnom liste. Uplatnenie komerčnej záruky nevylučuje ani neobmedzuje zákonné práva spotrebiteľa voči predávajúcemu.</p>

<p><em>Účinnosť od {{updated}}.</em></p>
`,
  },

  shipping: {
    title: 'Doprava a platba',
    slug: 'doprava-a-platba',
    excerpt:
      'Spôsoby a ceny dopravy, dodacie lehoty, prevzatie paletového tovaru a dostupné spôsoby platby.',
    metaTitle: 'Doprava a platba',
    metaDescription:
      'Doprava klimatizácií a tepelných čerpadiel po Slovensku: kuriér, paleta, osobný odber a dodanie s montážou. Platba kartou, prevodom alebo na dobierku.',
    bodyHtml: `
<p class="lead">Ceny dopravy sa počítajú podľa hmotnosti a spôsobu doručenia; presnú sumu vidíte v košíku pred odoslaním objednávky. Aktuálne tarify:</p>
<!-- slot:shippingTable -->

<h2 id="lehoty">Dodacie lehoty</h2>
<ul>
<li><strong>Skladom</strong> — expedícia do 2 pracovných dní od pripísania platby (pri dobierke od potvrdenia objednávky), doručenie kuriérom spravidla nasledujúci pracovný deň.</li>
<li><strong>Na objednávku</strong> — orientačná lehota v dňoch je uvedená pri produkte a v košíku; po potvrdení termínu dodávateľom vás informujeme e-mailom.</li>
<li><strong>Dodanie s montážou</strong> — tovar privezie montážna skupina v deň montáže; termín dohodneme telefonicky do 3 pracovných dní od zaplatenia.</li>
</ul>

<h2 id="paleta">Prevzatie paletového tovaru</h2>
<p>Vonkajšie jednotky a zariadenia nad 30 kg posielame na palete. Kuriér tovar zloží k prvým uzamykateľným dverám (nie na poschodie). Pri prevzatí skontrolujte obal; poškodenie zapíšte do prepravného listu a oznámte nám ho do 24 hodín na <a href="mailto:{{email}}">{{email}}</a> — inak nemusí byť neskoršia reklamácia prepravnej škody uznaná.</p>

<h2 id="platba">Spôsoby platby</h2>
<ul>
<li><strong>Karta online</strong> — Visa, Mastercard, Apple Pay, Google Pay cez zabezpečenú platobnú bránu; bez poplatku.</li>
<li><strong>Bankový prevod</strong> — po objednávke dostanete zálohovú faktúru s IBAN, variabilným symbolom a QR kódom; tovar rezervujeme do pripísania platby (spravidla 3 pracovné dni).</li>
<li><strong>Dobierka</strong> — poplatok {{codFee}}, dostupná do hodnoty objednávky {{codMax}}; platba kuriérovi kartou alebo v hotovosti.</li>
</ul>
<p>Všetky ceny sú vrátane DPH. Daňový doklad posielame elektronicky. Recyklačný poplatok, ak sa na tovar vzťahuje, je uvedený osobitne pri cene aj na faktúre.</p>
`,
  },

  withdrawal: {
    title: 'Odstúpenie od zmluvy',
    slug: 'odstupenie-od-zmluvy',
    excerpt:
      'Poučenie o práve spotrebiteľa odstúpiť od zmluvy do 14 dní, výnimky a formulár na odstúpenie (aj na stiahnutie v PDF).',
    metaTitle: 'Odstúpenie od zmluvy do 14 dní',
    metaDescription:
      'Poučenie o uplatnení práva spotrebiteľa na odstúpenie od zmluvy uzavretej na diaľku: lehota 14 dní, postup vrátenia tovaru, vrátenie platby, výnimky a formulár na stiahnutie.',
    bodyHtml: `
<h2 id="pravo">1. Právo odstúpiť od zmluvy</h2>
<p>Ako spotrebiteľ máte právo odstúpiť od kúpnej zmluvy uzavretej na diaľku <strong>bez uvedenia dôvodu do 14 dní</strong>. Lehota uplynie po 14 dňoch odo dňa, keď vy alebo vami určená tretia osoba (iná ako dopravca) prevezmete tovar; pri objednávke viacerých kusov dodaných oddelene odo dňa prevzatia posledného kusu. Pri zmluve o službe (napr. samostatne objednaná montáž) lehota plynie od uzavretia zmluvy.</p>
<p>Právo uplatníte jednoznačným vyhlásením (list poštou na {{address}} alebo e-mail na <a href="mailto:{{email}}">{{email}}</a>). Môžete použiť formulár nižšie, nie je to však povinné. Lehota je zachovaná, ak oznámenie odošlete v jej posledný deň. Prijatie odstúpenia vám bezodkladne potvrdíme e-mailom.</p>

<h2 id="dosledky">2. Dôsledky odstúpenia</h2>
<p>Vrátime vám všetky platby, ktoré ste uhradili v súvislosti so zmluvou, vrátane nákladov na doručenie (okrem dodatočných nákladov, ak ste si zvolili iný ako najlacnejší bežný spôsob doručenia), bez zbytočného odkladu a najneskôr do 14 dní odo dňa doručenia oznámenia o odstúpení. Platbu vrátime rovnakým spôsobom, aký ste použili pri platbe, ak sa nedohodneme inak; bez ďalších poplatkov. S vrátením platby môžeme počkať do vrátenia tovaru alebo do preukázania jeho odoslania, podľa toho, čo nastane skôr.</p>
<p>Tovar nám zašlite alebo doručte na adresu {{address}} najneskôr do 14 dní odo dňa uplatnenia práva. Priame náklady na vrátenie znášate vy; pri paletovom tovare (vonkajšie jednotky, tepelné čerpadlá), ktorý nemožno vrátiť poštou, odhadujeme náklady na 40 – 120 € podľa hmotnosti a vzdialenosti. Na požiadanie zabezpečíme prepravu za rovnakú cenu.</p>
<p>Zodpovedáte len za zníženie hodnoty tovaru v dôsledku zaobchádzania s ním nad rámec potrebný na zistenie jeho vlastností a funkčnosti (napr. spustenie split klimatizácie s otvorením chladiaceho okruhu).</p>

<h2 id="vynimky">3. Kedy odstúpiť nemožno</h2>
<ul>
<li>pri službe (montáž), ktorá bola úplne poskytnutá s vaším výslovným súhlasom pred uplynutím lehoty a s vedomím, že tým právo na odstúpenie zaniká,</li>
<li>pri tovare zhotovenom podľa vašich osobitných požiadaviek alebo vyrobenom na mieru (napr. skrátené/naformátované potrubné rozvody, atypické konzoly),</li>
<li>pri tovare, ktorý bol po dodaní neoddeliteľne zmiešaný s inou vecou (napr. zabudované rozvody),</li>
<li>pri tovare v uzavretom obale, ktorý nie je vhodné vrátiť z hygienických dôvodov, ak bol obal porušený (filtre, hygienické súčasti rekuperácie).</li>
</ul>

<h2 id="formular">4. Formulár na odstúpenie od zmluvy</h2>
<p>Vyplňte a zašlite tento formulár len v prípade, že si želáte odstúpiť od zmluvy. Môžete si ho stiahnuť ako PDF a vytlačiť, alebo text skopírovať do e-mailu.</p>
<!-- slot:withdrawalForm -->
`,
  },

  cookies: {
    title: 'Zásady používania cookies',
    slug: 'cookies',
    excerpt: 'Aké cookies používame, na aký účel, ako dlho a ako zmeniť svoje rozhodnutie.',
    metaTitle: 'Zásady používania cookies',
    metaDescription:
      'Prehľad cookies a podobných technológií na tomto webe: názov, účel, poskytovateľ a životnosť. Nastavenia súhlasu môžete kedykoľvek zmeniť.',
    bodyHtml: `
<p class="lead">Cookies sú malé textové súbory, ktoré prehliadač ukladá pri návšteve webu. Používame ich na to, aby obchod fungoval (košík, jazyk, platba), a — iba s vaším súhlasom — na anonymnú štatistiku a meranie reklamy. Súhlas si vyžiadame vopred v cookie lište; kým sa nerozhodnete, žiadny analytický ani marketingový nástroj sa nenačíta.</p>
<!-- slot:cmpButton -->

<h2 id="kategorie">Kategórie</h2>
<ul>
<li><strong>Nevyhnutné</strong> — bez nich obchod nefunguje; právnym základom je § 109 ods. 8 zákona č. 452/2021 Z. z. (výnimka pre nevyhnutné cookies), súhlas sa nevyžaduje.</li>
<li><strong>Funkčné</strong> — pohodlie navyše (napr. vložené mapy). Momentálne žiadne cookies tretích strán v tejto kategórii nepoužívame.</li>
<li><strong>Analytické</strong> — Google Analytics 4 s anonymizáciou IP a Consent Mode v2; načíta sa až po súhlase.</li>
<li><strong>Marketingové</strong> — meranie konverzií Google Ads; načíta sa až po súhlase.</li>
</ul>

<h2 id="zoznam">Zoznam cookies a úložísk</h2>
<p>Tabuľka sa generuje priamo z konfigurácie webu, preto je vždy aktuálna.</p>
<!-- slot:cookieTable -->

<h2 id="zmena">Ako zmeniť rozhodnutie</h2>
<p>Kliknite na <em>Nastavenia cookies</em> v päte ktorejkoľvek stránky alebo na tlačidlo vyššie. Súhlas platí 12 mesiacov alebo do zmeny týchto zásad (verzia {{policyVersion}}); potom sa lišta zobrazí znova. Cookies môžete kedykoľvek vymazať aj v nastaveniach prehliadača — nevyhnutné cookies sa pri ďalšej návšteve vytvoria znova.</p>

<h2 id="zaznam">Záznam o súhlase</h2>
<p>Vaše rozhodnutie ukladáme do cookie <code>karpan_consent</code> a do interného záznamu (anonymný identifikátor, kategórie, verzia zásad, čas, jednosmerný hash IP adresy s denným kľúčom). Záznam slúži výlučne na preukázanie súhlasu podľa čl. 7 ods. 1 GDPR a uchovávame ho 3 roky.</p>
`,
  },

  accessibility: {
    title: 'Vyhlásenie o prístupnosti',
    slug: 'vyhlasenie-o-pristupnosti',
    excerpt:
      'Záväzok {{legalName}} k prístupnosti webu podľa WCAG 2.1 AA a EN 301 549, stav súladu, známe obmedzenia a kontakt na nahlásenie bariér.',
    metaTitle: 'Vyhlásenie o prístupnosti',
    metaDescription:
      'Vyhlásenie o prístupnosti internetového obchodu podľa Európskeho aktu o prístupnosti (EAA): stav súladu s WCAG 2.1 AA, známe nedostatky a kontakt pre spätnú väzbu.',
    bodyHtml: `
<p class="lead">{{legalName}} sa zaväzuje sprístupniť tento internetový obchod v súlade so zákonom č. 351/2022 Z. z. o prístupnosti výrobkov a služieb pre osoby so zdravotným postihnutím, ktorým sa preberá smernica (EÚ) 2019/882 (Európsky akt o prístupnosti). Toto vyhlásenie sa vzťahuje na web dostupný na tejto doméne vrátane pokladne a zákazníckych e-mailov.</p>

<h2 id="stav">Stav súladu</h2>
<p>Web je <strong>čiastočne v súlade</strong> s harmonizovanou normou EN 301 549 (v3.2.1), ktorá pre webový obsah odkazuje na WCAG 2.1 na úrovni AA. Uvedený stav vyplýva z interného auditu (automatizované testy axe-core na všetkých kľúčových stránkach s nulovým počtom kritických chýb, prechod celého nákupného procesu klávesnicou a čítačkou obrazovky) vykonaného {{updated}}.</p>

<h2 id="co-funguje">Čo pre prístupnosť robíme</h2>
<ul>
<li>celý nákup od výberu tovaru po potvrdenie objednávky sa dá dokončiť iba klávesnicou s viditeľným zameraním;</li>
<li>farebný kontrast textu je najmenej 4,5 : 1, ovládacích prvkov 3 : 1;</li>
<li>formuláre majú prepojené označenia, chybové hlásenia vysvetľujú, ako chybu opraviť, a sú oznamované čítačkám obrazovky;</li>
<li>modálne okná držia zameranie, zatvárajú sa klávesom Esc a vracajú zameranie na pôvodné miesto;</li>
<li>web funguje pri zväčšení na 200 % a na mobilných zariadeniach bez vodorovného posúvania;</li>
<li>rešpektujeme nastavenie zníženého pohybu (prefers-reduced-motion);</li>
<li>nepoužívame CAPTCHA; ochrana proti robotom je pre používateľa neviditeľná.</li>
</ul>

<h2 id="obmedzenia">Známe obmedzenia</h2>
<ul>
<li>Niektoré dokumenty výrobcov (energetické štítky, informačné listy, návody vo formáte PDF) sú vytvorené tretími stranami a nemusia byť plne prístupné. Na požiadanie vám údaje z nich poskytneme v prístupnej forme.</li>
<li>Platobné okno karty poskytuje externý poskytovateľ platobnej brány; jeho prístupnosť monitorujeme, ale nemôžeme ju priamo ovplyvniť. Alternatívou je platba prevodom alebo na dobierku.</li>
</ul>

<h2 id="kontakt">Spätná väzba a kontakt</h2>
<p>Ak narazíte na bariéru alebo potrebujete informácie v inej forme, napíšte nám na <a href="mailto:{{email}}">{{email}}</a> alebo zavolajte na {{phone}} (pondelok – piatok 8:00 – 17:00). Odpovieme do 5 pracovných dní a bariéru sa pokúsime odstrániť v najkratšom možnom čase.</p>

<h2 id="vymahanie">Vymáhacie konanie</h2>
<p>Ak s našou odpoveďou nebudete spokojní, môžete sa obrátiť na orgán dohľadu nad prístupnosťou výrobkov a služieb podľa zákona č. 351/2022 Z. z.: {{supervisor}}.</p>

<p><em>Vyhlásenie bolo naposledy aktualizované {{updated}}.</em></p>
`,
  },

  disputes: {
    title: 'Riešenie sporov',
    slug: 'riesenie-sporov',
    excerpt:
      'Ako postupovať pri nespokojnosti: žiadosť o nápravu, alternatívne riešenie sporov (ARS) a príslušné orgány.',
    metaTitle: 'Riešenie sporov a ARS',
    metaDescription:
      'Informácie pre spotrebiteľov o alternatívnom riešení sporov podľa zákona č. 391/2015 Z. z., subjektoch ARS a orgáne dozoru.',
    bodyHtml: `
<h2 id="naprava">1. Najprv nám dajte vedieť</h2>
<p>Ak nie ste spokojní s vybavením objednávky alebo reklamácie, napíšte nám na <a href="mailto:{{email}}">{{email}}</a> alebo zavolajte na {{phone}}. Väčšinu situácií vyriešime priamo. Na žiadosť o nápravu odpovieme najneskôr do 30 dní.</p>

<h2 id="ars">2. Alternatívne riešenie sporov (ARS)</h2>
<p>Ak našu odpoveď považujete za nedostatočnú alebo neodpovieme do 30 dní, máte ako spotrebiteľ právo podať návrh na začatie alternatívneho riešenia sporu podľa zákona č. 391/2015 Z. z. Príslušným subjektom je najmä:</p>
<ul>
<li><strong>Slovenská obchodná inšpekcia</strong>, Ústredný inšpektorát, Odbor pre medzinárodné vzťahy a alternatívne riešenie spotrebiteľských sporov, Bajkalská 21/A, 827 99 Bratislava 27, e-mail <a href="mailto:ars@soi.sk">ars@soi.sk</a>, <a href="https://www.soi.sk/sk/alternativne-riesenie-spotrebitelskych-sporov.soi" rel="noopener">www.soi.sk</a>,</li>
<li>alebo iná oprávnená právnická osoba zapísaná v zozname subjektov ARS vedenom Ministerstvom hospodárstva SR (<a href="https://www.mhsr.sk" rel="noopener">www.mhsr.sk</a>).</li>
</ul>
<p>Návrh môžete podať písomne, elektronicky alebo ústne do zápisnice; ARS je pre spotrebiteľa bezplatné (subjekt môže požadovať poplatok najviac 5 €). Návrh možno podať do jedného roka od zamietnutia žiadosti o nápravu alebo márneho uplynutia lehoty na odpoveď.</p>

<h2 id="odr">3. Riešenie sporov online</h2>
<p>Európska platforma na riešenie sporov online (ODR) bola nariadením (EÚ) 2024/3228 zrušená a od 20. júla 2025 už nie je v prevádzke. Cezhraničné spory s kupujúcimi z iných členských štátov EÚ riešia subjekty ARS v spolupráci so sieťou Európskych spotrebiteľských centier (<a href="https://esc-sr.sk" rel="noopener">Európske spotrebiteľské centrum v SR</a>).</p>

<h2 id="sud">4. Súd</h2>
<p>Právo obrátiť sa na súd nie je ARS dotknuté. Pre spory so spotrebiteľmi je príslušný súd podľa bydliska spotrebiteľa v Slovenskej republike.</p>

<h2 id="dozor">5. Orgán dozoru</h2>
<p>{{supervisor}}. Dozor nad ochranou osobných údajov vykonáva Úrad na ochranu osobných údajov SR, Hraničná 12, 820 07 Bratislava.</p>
`,
  },
};
