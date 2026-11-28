import type { Metadata } from "next";
import QuietPage from "@/components/QuietPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What InstaGrab stores (almost nothing), how abuse protection works, cookies from ads and your rights.",
  alternates: { canonical: "/privacy-policy" },
};

export default function Page() {
  return (
    <QuietPage title="Privacy Policy" updated="November 2026">
      <p>InstaGrab is built to know as little about you as possible. There are no user accounts.</p>
      <h2>What we process</h2>
      <p>When you paste a link, it is sent to our server and used once to fetch the public media and text. <strong>We don’t write it to a database.</strong></p>
      <p>When the platform blocks our server, the link can be passed to one of these services, which fetch the same public post for us: snapsave.app, api.vkrdownloader.com, backend1.tioo.eu.org, or a Cobalt server set by the site owner or by you in Settings. Their own privacy policies apply to what they receive.</p>
      <p>If you create a short link, its target link is stored so the short link keeps working.</p>
      <h2>On your device</h2>
      <p>History, recent searches and your settings stay in your browser’s storage and never leave your device. You can clear them in Settings.</p>
      <p>If you add an Instagram Session ID in Settings, it is kept in a secure cookie that page scripts can’t read, sent only to our own API to fetch posts, and never logged. Remove it in Settings at any time.</p>
      <h2>What we log</h2>
      <p>Our hosting provider keeps standard, short-lived request logs (IP address, time, status code) that rotate automatically. Our own abuse protection stores a keyed hash of your IP address, not the address itself.</p>
      <h2>Cookies &amp; ads</h2>
      <p>Advertising partners run scripts on our pages and may set their own cookies under their own policies; ads are labelled <em>Sponsored</em>.</p>
      <h2>Your content</h2>
      <p>We host nothing. Media is streamed from the platform’s servers through ours to your device, without being saved on the way.</p>
      <h2>Contact</h2>
      <p>Questions: see the <a href="/contact">contact page</a>.</p>
    </QuietPage>
  );
}
