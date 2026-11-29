import LegalFoot from "@/components/LegalFoot";
import PlatformDownloader from "./PlatformDownloader";
import TrustLine from "./TrustLine";
import HowItWorks from "./HowItWorks";
import FAQ from "./FAQ";
import JsonLd from "./JsonLd";
import { DEFAULT_FAQ, faqJsonLd, type QA } from "@/lib/seo";

/** Shared shell for the five tool landing pages: hero + bar above the fold, SEO prose below. */
export default function ToolLanding({
  eyebrow, h1, lead, children, faq,
}: {
  eyebrow: string;
  h1: React.ReactNode;      // pass spans with .gilded on one word
  lead: string;
  children: React.ReactNode; // SEO article prose
  faq?: QA[];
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
            <div className="lh__tool intro-rise" style={{ ["--dl" as string]: "180ms" }}>
              <PlatformDownloader platform="instagram" embedded />
            </div>
            <div className="lh__trust intro-rise" style={{ ["--dl" as string]: "240ms" }}>
              <TrustLine />
            </div>
          </div>
        </section>

        <HowItWorks />

        <section className="section" style={{ paddingTop: 0 }}>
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
