import Link from "next/link";
import type { Metadata } from "next";
import "./landing.css";

export const metadata: Metadata = {
  title: "GateOne — Fast, Secure, Verified Access",
  description:
    "One access platform, three purpose-built experiences: the iPad gate-officer workflow, the mobile visitor application, and the web administration console.",
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

type App = {
  href: string;
  /** The web admin is a static HTML application, not an app-router route, so it
   *  is linked with a plain anchor: a Next <Link> would RSC-prefetch /web and
   *  log a 404 on every landing-page view. */
  external?: boolean;
  route: string;
  role: string;
  title: string;
  desc: string;
  tags: string[];
  preview: string;
  phone?: boolean;
};

const APPS: App[] = [
  {
    href: "/ipad",
    route: "/ipad",
    role: "Gate Officer",
    title: "iPad Application",
    desc: "The production gate-officer workstation. Issue, scan and verify passes, run entry and exit, and keep an eye on who is on site — built for iPad landscape at the gatehouse.",
    tags: ["Entry & exit", "QR verification", "Live occupancy", "Visit log"],
    preview: "/previews/ipad.png",
  },
  {
    href: "/mobile",
    route: "/mobile",
    role: "Visitor & Roving Guard",
    title: "Mobile Application",
    desc: "The phone-native experience for roving guards and visitors. Pre-approved entry, walk-in registration, self check-in verification and digital passes — one-handed, offline-tolerant.",
    tags: ["Pre-approved", "Direct entry", "Self check-in", "Digital pass"],
    preview: "/previews/mobile.png",
    phone: true,
  },
  {
    href: "/web",
    route: "/web",
    role: "Administration",
    title: "Web Application",
    desc: "The administration and management console. Approve vendor requests, manage worker rosters and documents, configure sites and gates, and report across the whole operation.",
    tags: ["Approvals", "Rosters", "Documents", "Reporting"],
    preview: "/previews/web.png",
    external: true,
  },
];

export default function Landing() {
  return (
    <main className="go-landing">
      <header className="go-lead">
        <div className="go-identity">
          <div className="go-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 2.5 4 6v6c0 4.6 3.2 8.4 8 9.5 4.8-1.1 8-4.9 8-9.5V6l-8-3.5Z" />
              <path d="m9 12 2.2 2.2L15.5 10" />
            </svg>
          </div>
          <div className="go-wordmark">
            GateOne
            <span>Access Management</span>
          </div>
        </div>

        <div className="go-eyebrow">
          <i aria-hidden="true" />
          One platform · Three experiences
        </div>

        <h1 className="go-h1">
          Fast, Secure, <em>Verified Access</em>
        </h1>
        <p className="go-lede">
          Enterprise visitor and contractor gate management for industrial sites. The same
          verified record, the same approval chain and the same design foundations — shaped
          for the device each person actually works on.
        </p>
      </header>

      <nav className="go-grid" aria-label="GateOne applications">
        {APPS.map((a) => {
          const content = (
            <>
          <div className={`go-preview${a.phone ? " go-preview--phone" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.preview} alt={`${a.title} preview`} loading="lazy" />
          </div>
          <div className="go-body">
            <div className="go-role">{a.role}</div>
            <h2 className="go-title">{a.title}</h2>
            <p className="go-desc">{a.desc}</p>
            <div className="go-tags">
              {a.tags.map((t) => (
                <span className="go-tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
            <div className="go-cta">
              <b>
                Launch
                <Arrow />
              </b>
              <span className="go-route">{a.route}</span>
            </div>
          </div>
            </>
          );
          // The web admin is a static HTML application, not an app-router
          // route, so it gets a plain anchor.
          return a.external ? (
            <a key={a.href} href={a.href} className="go-card">
              {content}
            </a>
          ) : (
            <Link key={a.href} href={a.href} className="go-card">
              {content}
            </Link>
          );
        })}
      </nav>

      <footer className="go-foot">
        <span>
          <i className="go-dot" aria-hidden="true" />
          Shared design foundations
        </span>
        <span>Single verified visitor record</span>
        <span>UAE / GCC industrial deployments</span>
      </footer>
    </main>
  );
}
