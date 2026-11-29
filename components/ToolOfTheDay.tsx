"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ToolIcon from "@/components/ToolIcon";
import { visibleTools } from "@/lib/registry";
import { useI18n } from "@/lib/i18n";

/** Daily spotlight (PRD §9.1 #5). The server picks the tool (lib/registry `toolOfTheDay`), so it is server-rendered. */
export default function ToolOfTheDay({ href }: { href?: string }) {
  const { t } = useI18n();
  const tool = visibleTools.find((x) => x.href === href);
  if (!tool) return null;
  return (
    <Link href={tool.href} className="tod">
      <ToolIcon category={tool.category} size={48} />
      <span className="tod__body">
        <span className="tod__label">{t("tools.tod")}</span>
        <b className="tod__name">{tool.name}</b>
        <span className="tod__desc">{tool.description}</span>
      </span>
      <ArrowRight className="tod__arrow" size={20} strokeWidth={2} aria-hidden="true" />
    </Link>
  );
}
