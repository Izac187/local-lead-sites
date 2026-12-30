import type { Metadata } from "next";
import SplitHero from "@/components/SplitHero";
import StickyMobileCTA from "@/components/StickyMobileCTA";
import FAQSection from "@/components/FAQSection";
import CalculatorSection from "@/components/CalculatorSection";
import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { getCityBySlug } from "@/lib/cities";

export const metadata: Metadata = {
  title: { absolute: siteConfig.pages.home.metaTitle },
  description: siteConfig.description,
  alternates: { canonical: `https://${siteConfig.domain}` },
};

/* ─── Trust bar icons ───────────────────────────────────────────── */
function ShieldIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-on-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
}
function ClockIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-on-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
}
function CheckCircleIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-on-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
}
function MapPinIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-on-dark)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>;
}

export default function Home() {
  const homeCity = siteConfig.homeCity;
  const homeCityData = homeCity ? getCityBySlug(homeCity.slug) : undefined;

  return (
    <>
      <SplitHero />

      {/* Alert strip (optional per site): one warm band under the hero */}
      {siteConfig.pages.home.alertStrip && (
        <div style={{ backgroundColor: "var(--heat)", color: "var(--heat-ink)" }}>
          <div className="container-site" style={{ display: "flex", alignItems: "center", gap: 16, minHeight: 64, flexWrap: "wrap", padding: "12px 20px" }}>
            {siteConfig.pages.home.alertStrip.label && (
              <span
                style={{
                  backgroundColor: "var(--heat-ink)",
                  color: "var(--heat)",
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  lineHeight: 1,
                  padding: "8px 12px",
                  borderRadius: "var(--radius-sm)",
                  fontFamily: "var(--font-body), system-ui, sans-serif",
                  whiteSpace: "nowrap",
                }}
              >
                {siteConfig.pages.home.alertStrip.label}
              </span>
            )}
            <span style={{ fontWeight: 600, fontSize: "1rem", fontFamily: "var(--font-body), system-ui, sans-serif", flex: "1 1 240px" }}>
              {siteConfig.pages.home.alertStrip.text}
            </span>
            <a
              href={siteConfig.phoneHref}
              style={{
                marginLeft: "auto",
                backgroundColor: "var(--heat-ink)",
                color: "rgb(var(--on-dark-rgb))",
                fontWeight: 600,
                fontSize: "0.9375rem",
                lineHeight: 1,
                padding: "12px 18px",
                borderRadius: "var(--radius-md)",
                fontFamily: "var(--font-body), system-ui, sans-serif",
                whiteSpace: "nowrap",
                textDecoration: "none",
              }}
            >
              {siteConfig.pages.home.alertStrip.linkLabel} {siteConfig.phone}
            </a>
          </div>
        </div>
      )}

      {/* Trust bar */}
      <section className="on-dark" style={{ backgroundColor: "var(--dark-mid)" }}>
        <div className="container-site">
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center" }}>
            {siteConfig.pages.home.trustBar
              .map((item, idx) => ({
                icon: [<ShieldIcon key="s" />, <ClockIcon key="c" />, <CheckCircleIcon key="ch" />, <MapPinIcon key="m" />][idx],
                ...item,
              }))
              .map(({ icon, label, sub }, i, arr) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                  padding: "24px 28px",
                  flex: "1 1 160px",
                  borderRight: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.1)" : "none",
                }}
              >
                {siteConfig.theme.trustBarIcons && (
                  <div style={{ width: 40, height: 40, borderRadius: "var(--radius-sm)", backgroundColor: "rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {icon}
                  </div>
                )}
                <div style={{ textAlign: "center" }}>
                  <p style={{ color: "#FFFFFF", fontWeight: 600, fontSize: "0.875rem", fontFamily: "var(--font-body), system-ui, sans-serif" }}>{label}</p>
                  <p style={{ color: "rgba(var(--on-dark-rgb),0.5)", fontSize: "0.75rem", fontFamily: "var(--font-body), system-ui, sans-serif" }}>{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" style={{ backgroundColor: "var(--bg)", paddingTop: 80, paddingBottom: 80 }}>
        <div className="container-site">
          <div className="eyebrow" style={{ marginBottom: 16 }}>
            <span className="eyebrow-line" />
            <span className="eyebrow-text">What We Do</span>
          </div>
          <h2 className="font-display text-balance" style={{ fontSize: "var(--display-lg)", color: "var(--text)", marginBottom: 48 }}>
            {siteConfig.pages.home.servicesHeading}
          </h2>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
            {siteConfig.services.map((s, i) => (
              <div
                key={s.title}
                style={{
                  backgroundColor: "var(--surface)",
                  border: "1.5px solid var(--border)",
                  borderRadius: "var(--radius-lg)",
                  padding: 28,
                }}
              >
                {siteConfig.theme.serviceNumerals && (
                  <p className="font-display" style={{ fontSize: "3rem", color: "var(--ember)", lineHeight: 1, marginBottom: 12 }}>
                    0{i + 1}
                  </p>
                )}
                <h3 className="font-display" style={{ fontSize: "1.4rem", color: "var(--text)", marginBottom: 10 }}>
                  {s.title}
                </h3>
                <p style={{ color: "var(--muted)", fontSize: "0.875rem", lineHeight: 1.65, fontFamily: "var(--font-body), system-ui, sans-serif", marginBottom: 16 }}>
                  {s.description}
                </p>
                {s.responseFact && (
                  <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12, marginBottom: 14 }}>
                    {siteConfig.pages.home.responseFactLabel && (
                      <p style={{ color: "var(--muted)", fontSize: "0.8125rem", fontWeight: 600, fontFamily: "var(--font-body), system-ui, sans-serif", marginBottom: 4 }}>
                        {siteConfig.pages.home.responseFactLabel}
                      </p>
                    )}
                    <p className="font-display" style={{ color: "var(--ember)", fontSize: "1.1rem", fontWeight: 600, lineHeight: 1.3 }}>
                      {s.responseFact}
                    </p>
                  </div>
                )}
                <a href="#form" style={{ color: "var(--ember)", fontSize: "0.875rem", fontWeight: 600, fontFamily: "var(--font-body), system-ui, sans-serif", textDecoration: "none" }}>
                  Get a quote &rarr;
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section id="estimate" className="on-dark" style={{ backgroundColor: "var(--dark)", paddingTop: 80, paddingBottom: 80 }}>
        <div className="container-site">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 48, alignItems: "center" }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: 16 }}>
                <span className="eyebrow-line" />
                <span className="eyebrow-text">Cost Estimator</span>
              </div>
              <h2 className="font-display text-white text-balance" style={{ fontSize: "var(--display-lg)", marginBottom: 20 }}>
                {siteConfig.pages.home.estimatorHeading}
              </h2>
              <p style={{ color: "rgba(var(--on-dark-rgb),0.7)", fontSize: "1rem", lineHeight: 1.7, fontFamily: "var(--font-body), system-ui, sans-serif", marginBottom: 24 }}>
                {siteConfig.pages.home.estimatorSubcopy}
              </p>
              <ol style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
                {siteConfig.pages.home.estimatorSteps.map((step, i) => (
                  <li key={step} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "var(--font-body), system-ui, sans-serif", color: "rgba(var(--on-dark-rgb),0.8)", fontSize: "0.9375rem" }}>
                    <span className="font-display" style={{ width: 32, height: 32, borderRadius: "50%", backgroundColor: "var(--accent-on-dark)", color: "var(--on-accent-on-dark)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0 }}>
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
            <CalculatorSection />
          </div>
        </div>
      </section>

      {/* Home city: the homepage doubles as this city's page (siteConfig.homeCity) */}
      {homeCity && homeCityData && (
        <section id="local" style={{ backgroundColor: "var(--surface)", paddingTop: 80, paddingBottom: 80 }}>
          <div className="container-site" style={{ maxWidth: 880 }}>
            <div className="eyebrow" style={{ marginBottom: 16 }}>
              <span className="eyebrow-line" />
              <span className="eyebrow-text">{homeCity.eyebrow}</span>
            </div>
            <h2 className="font-display text-balance" style={{ fontSize: "var(--display-lg)", color: "var(--text)", marginBottom: 24 }}>
              {homeCity.heading}
            </h2>
            {[...homeCity.paragraphs, homeCityData.uniqueNote].map((para) => (
              <p key={para} style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 16, maxWidth: "65ch" }}>
                {para}
              </p>
            ))}
            <p style={{ color: "var(--text)", fontWeight: 600, marginTop: 24, marginBottom: 8 }}>{homeCity.areasLabel}</p>
            <p style={{ color: "var(--muted)", lineHeight: 1.7, marginBottom: 24, maxWidth: "65ch" }}>
              {[...homeCityData.localPoiMarkers, ...homeCityData.zipCodes].join(" · ")}
            </p>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexWrap: "wrap", gap: "10px 24px", marginBottom: 24 }}>
              {homeCity.links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} style={{ color: "var(--ember)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 3 }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <a
              href={homeCityData.permitOfficeUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--muted)", fontSize: "0.875rem", textDecoration: "underline", textUnderlineOffset: 3 }}
            >
              {homeCity.permitLabel}
            </a>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" style={{ backgroundColor: "var(--bg)", paddingTop: 80, paddingBottom: 80 }}>
        <div className="container-site" style={{ maxWidth: 720 }}>
          <div className="eyebrow" style={{ marginBottom: 16 }}>
            <span className="eyebrow-line" />
            <span className="eyebrow-text">Common Questions</span>
          </div>
          <h2 className="font-display text-balance" style={{ fontSize: "var(--display-lg)", color: "var(--text)", marginBottom: 40 }}>
            {siteConfig.pages.home.faqHeading ?? "What Homeowners Ask"}
          </h2>
          <FAQSection />
        </div>
      </section>

      {/* CTA banner */}
      <section style={{ backgroundColor: "var(--ember)", paddingTop: 64, paddingBottom: 64, textAlign: "center" }}>
        <div className="container-site">
          <h2 className="font-display text-white text-balance" style={{ fontSize: "var(--display-lg)", marginBottom: 16 }}>
            Ready for a Free Estimate?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "1.0625rem", fontFamily: "var(--font-body), system-ui, sans-serif", marginBottom: 28 }}>
            30-minute callback, no obligation. Mon&ndash;Sat, 7am&ndash;8pm.
          </p>
          <a
            href="#form"
            style={{
              display: "inline-block",
              backgroundColor: "#FFFFFF",
              color: "var(--ember)",
              fontFamily: "var(--font-body), system-ui, sans-serif",
              fontWeight: 700,
              fontSize: "1rem",
              padding: "14px 32px",
              borderRadius: "var(--radius-md)",
              textDecoration: "none",
            }}
          >
            Get My Free Estimate &rarr;
          </a>
        </div>
      </section>

      <StickyMobileCTA />
    </>
  );
}
