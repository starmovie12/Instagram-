import type { Metadata } from "next";
import ToolsScreen from "@/components/ToolsScreen";
import { TOOL_COUNT, toolOfTheDay } from "@/lib/registry";
import "./tools.css";

export const metadata: Metadata = {
  title: "All Tools — Instagram, Facebook, TikTok Downloaders & Creator Tools",
  description: `Browse all ${TOOL_COUNT} free tools: Instagram, Facebook, TikTok, YouTube, Pinterest, X and Threads downloaders, AI caption & hashtag generators, analytics, photo studio and more.`,
  alternates: { canonical: "/tools" },
};

/** The tool of the day changes at UTC midnight; the page is rebuilt within the hour after. */
export const revalidate = 3600;

export default function Page() {
  return <ToolsScreen todHref={toolOfTheDay()?.href} />;
}
