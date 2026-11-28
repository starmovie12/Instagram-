import type { Metadata } from "next";
import HowToButton from "@/components/HowToButton";
import HomeHero from "@/components/HomeHero";
import SmartLinkBox from "@/components/SmartLinkBox";
import HomeToolsGrid from "@/components/HomeToolsGrid";
import JsonLd from "@/components/JsonLd";
import HomeEntrance from "@/components/motion/HomeEntrance";
import { organizationJsonLd, webAppJsonLd, websiteJsonLd } from "@/lib/seo";
import "./home.css";

export const metadata: Metadata = {
  title: { absolute: "InstaGrab — Instagram Reels, Story, Caption & Hashtag Downloader" },
  description:
    "Free Instagram downloader for reels, photos, stories and carousels in HD — plus the full caption and every hashtag. No login. Links aren't kept on our servers.",
  alternates: { canonical: "/" },
};

/**
 * Home (PRD §7, AC-5, unslop pass): Header → Hero (headline, Smart Link Box, How to download;
 * a result preview on desktop) →
 * Tools & Platforms — and nothing after (no footer, FAQ, ad or result; the box only
 * routes). Header + Island/Rail come from AppShell. Static, zero network calls.
 */
export default function Home() {
  return (
    <>
      <JsonLd data={webAppJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={organizationJsonLd()} />
      <HomeEntrance />
      <main className="home">
        <div className="home-rise" style={{ ["--rise-delay" as string]: "0ms" }}>
          <HomeHero>
            <div className="home__box"><SmartLinkBox /></div>
            <HowToButton />
          </HomeHero>
        </div>
        <HomeToolsGrid />
      </main>
    </>
  );
}
