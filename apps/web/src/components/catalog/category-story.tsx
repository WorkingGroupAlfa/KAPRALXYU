/**
 * Category copy shown below the product listing. The intro becomes a two-column lead (title on the
 * left, large first paragraph + remaining paragraphs on the right); the long SEO text is split at
 * its <h2> headings into numbered cards on a full-width grid, so it reads as sections instead of
 * one long column. All text stays server-rendered for crawlers.
 */

interface Chapter {
  title: string;
  html: string;
}

/** Splits HTML at top-level <h2> headings: text before the first heading + one chapter per heading. */
function splitAtH2(html: string): { lead: string; chapters: Chapter[] } {
  const parts = html.split(/(?=<h2[\s>])/i);
  const lead = parts[0] && !/^<h2[\s>]/i.test(parts[0]) ? parts.shift()! : '';
  const chapters = parts.map((part) => {
    const m = part.match(/^<h2[^>]*>([\s\S]*?)<\/h2>/i);
    return {
      title: m ? m[1]!.replace(/<[^>]+>/g, '').trim() : '',
      html: m ? part.slice(m[0].length) : part,
    };
  });
  return { lead, chapters };
}

/** First <p>…</p> of a block, and everything after it. */
function splitFirstParagraph(html: string): { first: string; rest: string } {
  const m = html.match(/^\s*<p[^>]*>[\s\S]*?<\/p>/i);
  return m ? { first: m[0], rest: html.slice(m[0].length) } : { first: '', rest: html };
}

const prose =
  '[&_p]:mt-3 [&_p:first-child]:mt-0 [&_ul]:mt-3 [&_ul]:space-y-2 [&_li]:relative [&_li]:pl-5 ' +
  "[&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.6em] [&_li]:before:h-1.5 [&_li]:before:w-1.5 [&_li]:before:rounded-full [&_li]:before:bg-frost [&_li]:before:content-[''] " +
  '[&_strong]:font-semibold [&_strong]:text-ink [&_a]:font-semibold';

export function CategoryStory({
  eyebrow,
  title,
  introHtml,
  seoHtml,
  className,
}: {
  eyebrow: string;
  title: string;
  introHtml?: string | null;
  seoHtml?: string | null;
  className?: string;
}) {
  const intro = splitAtH2(introHtml ?? '');
  const seo = splitAtH2(seoHtml ?? '');
  const lead = splitFirstParagraph(intro.lead + seo.lead);
  const chapters = [...intro.chapters, ...seo.chapters].filter((c) => c.title || c.html.trim());
  if (!lead.first && !lead.rest.trim() && chapters.length === 0) return null;

  return (
    <section aria-label={eyebrow} className={className}>
      <div className="grid gap-8 border-t border-border pt-12 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-frost-strong">
            {eyebrow}
          </p>
          <h2 className="mt-3 text-2xl md:text-3xl">{title}</h2>
          <div
            aria-hidden="true"
            className="mt-5 h-1 w-20 rounded-full bg-linear-to-r from-frost to-ember"
          />
        </div>
        <div className="lg:col-span-8">
          {lead.first ? (
            <div
              className="text-lg leading-relaxed text-ink md:text-xl [&_p]:m-0"
              dangerouslySetInnerHTML={{ __html: lead.first }}
            />
          ) : null}
          {lead.rest.trim() ? (
            <div
              className={`mt-6 gap-10 text-steel md:columns-2 [&_p]:break-inside-avoid ${prose}`}
              dangerouslySetInnerHTML={{ __html: lead.rest }}
            />
          ) : null}
        </div>
      </div>

      {chapters.length > 0 ? (
        <ol className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {chapters.map((c, i) => (
            <li
              key={i}
              className="flex flex-col rounded border border-border bg-surface p-6 transition-colors hover:border-frost"
            >
              <span className="data text-sm font-semibold text-frost-strong">
                {String(i + 1).padStart(2, '0')}
              </span>
              {c.title ? <h3 className="mt-2 text-lg leading-snug">{c.title}</h3> : null}
              <div
                className={`mt-3 text-sm leading-relaxed text-steel ${prose}`}
                dangerouslySetInnerHTML={{ __html: c.html }}
              />
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
