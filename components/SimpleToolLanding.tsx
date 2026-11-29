import LegalFoot from "@/components/LegalFoot";
import FAQ from "./FAQ";
import JsonLd from "./JsonLd";
import { DEFAULT_FAQ, faqJsonLd, type QA } from "@/lib/seo";

/**
 * Landing shell for tools that bring their own interactive UI (client-side
 * utilities, username tools) instead of the paste bar: hero + the tool +
 * SEO prose + FAQ. Same rhythm as ToolLanding.
 */
export default function SimpleToolLanding({
  eyebrow, h1, lead, tool, children, faq, wide = false,
}: {
  eyebrow: string;
  h1: React.ReactNode;
  lead: string;
  tool: React.ReactNode;         // the interactive tool
  children: React.ReactNode;     // SEO article prose
  faq?: QA[];
  wide?: boolean;
}) {
  return (
    <>
      <JsonLd data={faqJsonLd(faq ?? DEFAULT_FAQ)} />
      <main>
        <section className="lh">
          <div className="container">
            <p className="lh__eyebrow intro-rise">{eyebrow}</p>
            <h1 className="lh__title intro-rise" style={{ ["--dl" as string]: "60ms" }}>
              {h1}
            </h1>
            <p className="lh__lead intro-rise" style={{ ["--dl" as string]: "120ms" }}>{lead}</p>
            <div className="lh__tool intro-rise" data-wide={wide ? "true" : undefined} style={{ ["--dl" as string]: "180ms" }}>
              {tool}
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 8 }}>
          <div className="container">
            <div>
              <div className="article">{children}</div>
            </div>
          </div>
        </section>

        <FAQ items={faq} />
      </main>
      <LegalFoot />
    </>
  );
}
