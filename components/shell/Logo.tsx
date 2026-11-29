import Link from "next/link";
import { BRAND } from "@/lib/brand";

/** InstaGrab mark — one solid brand colour, viewfinder + download arrow (unslop: no gradient tile). */
export function LogoMark() {
  return (
    <svg
      width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true"
      style={{
        width: 32, height: 32,
        borderRadius: 9, flexShrink: 0,
      }}
    >
      <rect x="0" y="0" width="44" height="44" rx="12" style={{ fill: "var(--color-primary)" }} />
      <path d="M12 17V14.5C12 13.12 13.12 12 14.5 12H17M27 12H29.5C30.88 12 32 13.12 32 14.5V17M32 27V29.5C32 30.88 30.88 32 29.5 32H27M17 32H14.5C13.12 32 12 30.88 12 29.5V27" style={{ stroke: "var(--white)" }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 16.5V26M22 26L18 22M22 26L26 22" style={{ stroke: "var(--white)" }} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Logo + website naam; tap = Home. Naam `lib/brand.ts` se. */
export default function Logo() {
  return (
    <Link href="/" aria-label={`${BRAND.name} home`} className="gh__brand">
      <LogoMark />
      <span className="gh__name">{BRAND.nameParts[0]}<span>{BRAND.nameParts[1]}</span></span>
    </Link>
  );
}
