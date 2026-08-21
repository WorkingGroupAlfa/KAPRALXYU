import { useMessages } from 'next-intl';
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
 * Technical parameters: grouped rows, numbers in the data font aligned right, units muted,
 * zero radius, hairlines only. Attribute labels come from messages (product.attributes.*),
 * values from the DB per locale.
 */
export function ParametersTable({ attributes }: { attributes: AttributeDto[] }) {
  const messages = useMessages();
  // Attribute keys are data-driven, so labels are looked up in the message object with a readable fallback.
  const attrLabels = messages.product.attributes as Record<string, string>;
  const groupLabels = messages.product.attributeGroups as Record<string, string>;
  const groups = GROUP_ORDER.filter((g) => attributes.some((a) => a.groupKey === g));
  const extra = [...new Set(attributes.map((a) => a.groupKey))].filter(
    (g) => !(GROUP_ORDER as readonly string[]).includes(g),
  );
  const isNumeric = (v: string) => /^[-−+]?[\d\s.,–…+°×/-]+$/.test(v) && /\d/.test(v);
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
              isNumeric={isNumeric}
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
  isNumeric,
}: {
  title: string;
  rows: AttributeDto[];
  label: (key: string) => string;
  isNumeric: (v: string) => boolean;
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
          <Td numeric={isNumeric(row.value)}>
            {row.value}
            {row.unit ? <Unit>{row.unit}</Unit> : null}
          </Td>
        </Tr>
      ))}
    </>
  );
}
