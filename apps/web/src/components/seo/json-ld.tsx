/** Renders one or more JSON-LD objects. Null entries are skipped. */
export function JsonLd({
  data,
}: {
  data: Array<Record<string, unknown> | null> | Record<string, unknown>;
}) {
  const items = (Array.isArray(data) ? data : [data]).filter(
    (d): d is Record<string, unknown> => d !== null,
  );
  if (items.length === 0) return null;
  return (
    <>
      {items.map((item, index) => (
        <script
          key={index}
          type="application/ld+json"
          // JSON-LD must be raw JSON inside the script tag; escape "<" to prevent script breakout.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, '\u003c') }}
        />
      ))}
    </>
  );
}
