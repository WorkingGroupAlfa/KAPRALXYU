import { useFormatter, useMessages } from 'next-intl';
import type { AttributeDto } from '@/lib/catalog/products';
import { Table, TableScroll, TBody, Td, Th, Tr, Unit } from '@/components/ui/table';

const GROUP_ORDER = [
  'general',
  'power',
  'efficiency',
  'noise',
  'refrigerant',
  'dimensions',
  'features',
] as const;

/**
 * Technical parameters: grouped rows, values in one left-aligned column, units muted,
 * zero radius, hairlines only. Attribute labels come from messages (product.attributes.*),
 * values from the DB per locale.
 */
export function ParametersTable({ attributes }: { attributes: AttributeDto[] }) {
  const messages = useMessages();
  const format = useFormatter();
  // Attribute keys are data-driven, so labels are looked up in the message object with a readable fallback.
  const attrLabels = messages.product.attributes as Record<string, string>;
  const groupLabels = messages.product.attributeGroups as Record<string, string>;
  const groups = GROUP_ORDER.filter((g) => attributes.some((a) => a.groupKey === g));
  const extra = [...new Set(attributes.map((a) => a.groupKey))].filter(
    (g) => !(GROUP_ORDER as readonly string[]).includes(g),
  );
  const unitLabels = messages.product.units as Record<string, string>;
  // Stored as "3.40"; shown the way the rest of the page writes numbers ("3,4").
  const value = (v: string) =>
    /^\d+\.\d+$/.test(v) ? format.number(Number(v), { maximumFractionDigits: 2 }) : v;
  const unit = (u: string) => unitLabels[u] ?? u;
  const label = (key: string) => attrLabels[key] ?? key.replace(/_/g, ' ');

  return (
    <TableScroll>
      <Table className="rounded-none">
        <TBody>
          {[...groups, ...extra].map((group) => (
            <GroupRows
              key={group}
              title={groupLabels[group] ?? group}
              rows={attributes.filter((a) => a.groupKey === group)}
              label={label}
              value={value}
              unit={unit}
            />
          ))}
        </TBody>
      </Table>
    </TableScroll>
  );
}

function GroupRows({
  title,
  rows,
  label,
  value,
  unit,
}: {
  title: string;
  rows: AttributeDto[];
  label: (key: string) => string;
  value: (v: string) => string;
  unit: (u: string) => string;
}) {
  return (
    <>
      <Tr>
        <Th group colSpan={2}>
          {title}
        </Th>
      </Tr>
      {rows.map((row) => (
        <Tr key={row.attrKey}>
          <Th scope="row" className="w-1/2 font-normal text-ink">
            {label(row.attrKey)}
          </Th>
          <Td className="tabular-nums">
            {value(row.value)}
            {row.unit ? <Unit>{unit(row.unit)}</Unit> : null}
          </Td>
        </Tr>
      ))}
    </>
  );
}
