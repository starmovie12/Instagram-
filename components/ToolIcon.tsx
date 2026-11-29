import { Download, Wand2, BarChart3, Palette, Wrench, Flame, Globe2 } from "lucide-react";
import type { ToolItem } from "@/lib/registry";

/** Category icon on a neutral tile (unslop pass): the icon carries the meaning, not a colour. */
const CAT: Record<ToolItem["category"], { Icon: React.ElementType }> = {
  downloaders: { Icon: Download },
  platforms:   { Icon: Globe2 },
  ai:          { Icon: Wand2 },
  analytics:   { Icon: BarChart3 },
  visual:      { Icon: Palette },
  utilities:   { Icon: Wrench },
  fun:         { Icon: Flame },
};

export const CATEGORY_ICON = Object.fromEntries(Object.entries(CAT).map(([k, v]) => [k, v.Icon])) as Record<ToolItem["category"], React.ElementType>;

export default function ToolIcon({ category, size = 56 }: { category: ToolItem["category"]; size?: number }) {
  const { Icon } = CAT[category] ?? CAT.utilities;
  return (
    <span className="ticon" aria-hidden="true" style={{ width: size, height: size, borderRadius: Math.round(size * 0.29) }}>
      <Icon size={Math.round(size * 0.42)} strokeWidth={1.75} />
    </span>
  );
}
