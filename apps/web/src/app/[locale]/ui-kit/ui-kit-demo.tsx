'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Sheet } from '@/components/ui/sheet';
import { Table, TableScroll, TBody, Td, Th, THead, Tr, Unit } from '@/components/ui/table';
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

/**
 * Real copy from the product brief is used throughout so the gallery doubles as a
 * diacritics check (ľ š č ť ž ý á í é ô ä ú ň ó ď / ß ü ö ä) for all three font roles.
 */
export function UiKitDemo() {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [area, setArea] = React.useState('');
  const areaError =
    area !== '' && Number(area) < 5
      ? 'Zadajte plochu aspoň 5 m². Menšie miestnosti riešime individuálne.'
      : undefined;

  return (
    <div className="mt-10 flex flex-col gap-14">
      <Section title="Typografia">
        <div className="flex flex-col gap-3">
          <p className="font-display text-4xl font-semibold leading-none">
            Klimatizácia, ktorá sedí na vašu miestnosť
          </p>
          <p className="font-display text-2xl">
            Wärmepumpe für Ihr Haus — ß ü ö ä ľ š č ť ž ý á í é ô ä ú ň ó ď
          </p>
          <p className="max-w-[68ch]">
            Chladiaci okruh smie otvárať len technik s certifikátom na F-plyny. Naše tímy majú
            certifikát a montáž vám vypočítame vopred — vrátane materiálu.
          </p>
          <p className="data text-base">
            3,5 kW · 25–35 m² · 19 dB · SEER 8,50 · SCOP 4,60 · R32 / GWP 675 / 0,9 kg · SKU FTXF35E
          </p>
        </div>
      </Section>

      <Section title="Button">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Pridať do košíka</Button>
          <Button variant="ember">Objednať montáž</Button>
          <Button variant="secondary">Cena s montážou</Button>
          <Button variant="ghost">Porovnať</Button>
          <Button variant="danger">Odstrániť z košíka</Button>
          <Button disabled>Vypredané</Button>
          <Button loading>Vypočítať výkon</Button>
          <Button size="sm" variant="secondary">
            Upozorniť na naskladnenie
          </Button>
          <Button size="lg" onClick={() => toast('Pridané do košíka')}>
            Pridať do košíka
          </Button>
        </div>
      </Section>

      <Section title="Field · Input · Select · Textarea">
        <form
          className="grid max-w-2xl gap-6 md:grid-cols-2"
          onSubmit={(event) => event.preventDefault()}
        >
          <Field
            label="Plocha miestnosti (m²)"
            required
            error={areaError}
            hint="Vnútorná plocha bez stien."
          >
            <Input
              type="number"
              inputMode="numeric"
              min={5}
              max={200}
              suffix="m²"
              value={area}
              onChange={(event) => setArea(event.target.value)}
              placeholder="28"
            />
          </Field>
          <Field label="Typ miestnosti" required>
            <Select
              placeholder="Vyberte typ"
              options={[
                { value: 'living', label: 'Obývačka' },
                { value: 'bedroom', label: 'Spálňa' },
                { value: 'office', label: 'Kancelária' },
                { value: 'attic', label: 'Podkrovie' },
                { value: 'server', label: 'Serverovňa' },
              ]}
            />
          </Field>
          <Field
            label="Telefón"
            required
            hint="Montáž si dohodneme telefonicky, preto ho potrebujeme."
          >
            <Input type="tel" autoComplete="tel" placeholder="+421 9xx xxx xxx" data />
          </Field>
          <Field label="E-mail" optionalLabel="nepovinné" disabled>
            <Input type="email" autoComplete="email" />
          </Field>
          <Field label="Poznámka k montáži" optionalLabel="nepovinné" className="md:col-span-2">
            <Textarea placeholder="Napríklad: 3. poschodie bez výťahu, vonkajšia jednotka na balkón." />
          </Field>
          <div className="md:col-span-2">
            <Button type="submit">Vypočítať výkon</Button>
          </div>
        </form>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap gap-2">
          <Badge variant="success">Skladom 14 ks</Badge>
          <Badge variant="neutral">Na objednávku, 10–14 dní</Badge>
          <Badge variant="error">Vypredané</Badge>
          <Badge variant="frost" data>
            A+++
          </Badge>
          <Badge variant="ember" data>
            A++
          </Badge>
          <Badge variant="outline" data>
            19 dB
          </Badge>
          <Badge variant="warning">Posledný kus</Badge>
        </div>
      </Section>

      <Section title="Table (dáta)">
        <TableScroll>
          <Table>
            <THead>
              <Tr>
                <Th>Parameter</Th>
                <Th numeric>Hodnota</Th>
              </Tr>
            </THead>
            <TBody>
              <Tr>
                <Th group colSpan={2}>
                  Výkon
                </Th>
              </Tr>
              <Tr>
                <Td>Chladiaci výkon</Td>
                <Td numeric>
                  3,50<Unit>kW</Unit>
                </Td>
              </Tr>
              <Tr>
                <Td>Vykurovací výkon</Td>
                <Td numeric>
                  4,00<Unit>kW</Unit>
                </Td>
              </Tr>
              <Tr>
                <Th group colSpan={2}>
                  Hluk
                </Th>
              </Tr>
              <Tr>
                <Td>Hlučnosť vnútornej jednotky (min.)</Td>
                <Td numeric>
                  19<Unit>dB(A)</Unit>
                </Td>
              </Tr>
              <Tr>
                <Th group colSpan={2}>
                  Chladivo
                </Th>
              </Tr>
              <Tr>
                <Td>Typ / GWP / náplň</Td>
                <Td numeric>R32 / 675 / 0,9 kg</Td>
              </Tr>
            </TBody>
          </Table>
        </TableScroll>
      </Section>

      <Section title="Tabs">
        <Tabs defaultValue="popis">
          <TabList>
            <Tab value="popis">Popis</Tab>
            <Tab value="parametre">Parametre</Tab>
            <Tab value="dokumenty">Dokumenty</Tab>
            <Tab value="montaz">Montáž</Tab>
            <Tab value="otazky">Otázky</Tab>
          </TabList>
          <TabPanel value="popis">
            <p>Nástenná klimatizácia pre miestnosti 25–35 m². Tichý chod od 19 dB, chladivo R32.</p>
          </TabPanel>
          <TabPanel value="parametre">
            <p className="data">SEER 8,50 · SCOP 4,60 · A+++ / A++</p>
          </TabPanel>
          <TabPanel value="dokumenty">
            <p>
              Energetický štítok (PDF) · Informačný list výrobku (PDF) · Vyhlásenie o zhode (PDF)
            </p>
          </TabPanel>
          <TabPanel value="montaz">
            <div className="max-w-[68ch] rounded border border-border bg-surface p-4">
              <p>
                Toto zariadenie je predplnené chladivom R32. Podľa nariadenia EÚ ho smie inštalovať
                len certifikovaná firma. Pri objednávke si vyberiete montáž od nás alebo zadáte
                číslo certifikátu vášho technika.
              </p>
            </div>
          </TabPanel>
          <TabPanel value="otazky">
            <p>Ako často čistiť filtre? Každé 2–4 týždne počas sezóny.</p>
          </TabPanel>
        </Tabs>
      </Section>

      <Section title="Dialog · Sheet">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            Energetický štítok
          </Button>
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>
            Zhrnutie objednávky
          </Button>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Energetický štítok — Daikin Sensira+ FTXF35E"
          description="Trieda energetickej účinnosti podľa nariadenia EÚ 626/2011."
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                Zavrieť
              </Button>
              <Button data-autofocus>Stiahnuť informačný list (PDF)</Button>
            </>
          }
        >
          <dl className="grid grid-cols-2 gap-y-2">
            <dt className="text-steel">Chladenie</dt>
            <dd className="data">A+++ · SEER 8,50</dd>
            <dt className="text-steel">Vykurovanie</dt>
            <dd className="data">A++ · SCOP 4,60</dd>
            <dt className="text-steel">Škála</dt>
            <dd className="data">A+++ – D</dd>
          </dl>
        </Dialog>
        <Sheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          title="Zhrnutie objednávky"
          side="right"
          footer={<Button fullWidth>Pokračovať na platbu</Button>}
        >
          <ul className="flex flex-col divide-y divide-border">
            <li className="flex justify-between py-3">
              <span>Daikin Sensira+ FTXF35E</span>
              <span className="data">1 049,00 €</span>
            </li>
            <li className="flex justify-between py-3">
              <span>Montáž do 3 m potrubia</span>
              <span className="data">320,00 €</span>
            </li>
            <li className="flex justify-between py-3 font-semibold">
              <span>Spolu s DPH</span>
              <span className="data">1 369,00 €</span>
            </li>
          </ul>
        </Sheet>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`ui-${title}`}>
      <h2
        id={`ui-${title}`}
        className="eyebrow mb-5 border-b border-border pb-2 font-data text-xs font-medium tracking-[0.08em]"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
