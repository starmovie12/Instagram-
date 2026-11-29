import { Copy, Download, Play } from "lucide-react";

/**
 * Home hero (unslop pass). Left: what the product does, for whom, in plain words — the Smart Link Box
 * and the "How to download" link are passed in as children so they stay client components.
 * Right (≥ 1024 px): a code-built preview of the result screen — the one place on Home that carries
 * rich colour: a painted reel frame, its caption and hashtags. Decorative only (aria-hidden), no network.
 */
export default function HomeHero({ children }: { children: React.ReactNode }) {
  return (
    <section className="hh" aria-labelledby="hh-title">
      <div className="hh__copy">
        <h1 id="hh-title" className="hh__title">Instagram downloader for reels, stories and posts</h1>
        <p className="hh__lead">
          Paste a link from Instagram, Facebook, TikTok, YouTube, Pinterest, X or Threads. You get the file in HD,
          its caption and every hashtag. No login, and your links aren’t kept on our servers.
        </p>
        {children}
      </div>

      <div className="hh__visual" aria-hidden="true">
        <p className="hh__note">Example result</p>
        <div className="hp">
          <div className="hp__media">
            <span className="hp__sky" />
            <span className="hp__sun" />
            <span className="hp__sea" />
            <span className="hp__hill hp__hill--back" />
            <span className="hp__hill hp__hill--front" />
            <span className="hp__tag">Reel · 0:24</span>
            <span className="hp__play"><Play size={18} strokeWidth={2} fill="currentColor" /></span>
          </div>
          <div className="hp__body">
            <div className="hp__who">
              <span className="hp__avatar">G</span>
              <span className="hp__handle">@goa.diaries</span>
              <span className="hp__meta">1080 × 1920 · 2.4M views</span>
            </div>
            <span className="hp__primary"><Download size={18} strokeWidth={2.2} /> Download HD</span>
            <p className="hp__caption">Sunset at Palolem after a week of rain. Worth the 6 am bus.</p>
            <div className="hp__tags">
              <span>#goa</span><span>#palolem</span><span>#sunset</span><span>#monsoon</span>
            </div>
            <span className="hp__copy"><Copy size={16} strokeWidth={2} /> Copy caption</span>
          </div>
        </div>
      </div>
    </section>
  );
}
