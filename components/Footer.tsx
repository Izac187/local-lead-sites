"use client";

import { Fragment } from "react";
import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { servicePages } from "@/lib/servicePages";
import { cities, cityPath } from "@/lib/cities";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer style={{ backgroundColor: "var(--dark)" }}>
      {/* Main footer grid */}
      <div
        className="container-site"
        style={{ paddingTop: 56, paddingBottom: 40 }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 40,
          }}
        >
          {/* Brand + NAP column */}
          <div>
            <p
              className="font-display"
              style={{ fontSize: "1.5rem", color: "#FFFFFF", marginBottom: 12 }}
            >
              {siteConfig.footer.brandLead}{" "}
              <span style={{ color: "var(--accent-on-dark)" }}>{siteConfig.footer.brandEmphasis}</span>
              {" " + siteConfig.footer.brandTail}
            </p>
            <p
              style={{
                color: "rgba(var(--on-dark-rgb),0.5)",
                fontSize: "0.875rem",
                lineHeight: 1.6,
                fontFamily: "var(--font-body), system-ui, sans-serif",
                marginBottom: 12,
              }}
            >
              {siteConfig.footer.blurb}
            </p>
            <a
              href={siteConfig.phoneHref}
              className="font-display"
              style={{
                fontSize: "1.25rem",
                color: "#FFFFFF",
                textDecoration: "none",
                letterSpacing: "0.01em",
                display: "block",
                marginBottom: 6,
              }}
            >
              {siteConfig.phone}
            </a>
            <p
              style={{
                color: "rgba(var(--on-dark-rgb),0.4)",
                fontSize: "0.8125rem",
                fontFamily: "var(--font-body), system-ui, sans-serif",
              }}
            >
              {siteConfig.address.city}, {siteConfig.address.state}{" "}
              {siteConfig.address.zip}
            </p>
          </div>

          {/* Quick links column */}
          <div>
            <p
              style={{
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: "0.8125rem",
                letterSpacing: "var(--footer-heading-tracking, 0.1em)",
                textTransform: "var(--eyebrow-transform)" as const,
                fontFamily: "var(--font-body), system-ui, sans-serif",
                marginBottom: 16,
              }}
            >
              Quick Links
            </p>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { href: "/calculator", label: "Cost Calculator" },
                { href: "/services", label: "All Services" },
                { href: "/locations", label: "Service Areas" },
                { href: "/blog", label: `${siteConfig.niche} Blog` },
                { href: "/about", label: "About Us" },
                { href: "/contact", label: "Contact" },
                { href: "/privacy", label: "Privacy Policy" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    style={{
                      color: "rgba(var(--on-dark-rgb),0.6)",
                      fontSize: "0.875rem",
                      fontFamily: "var(--font-body), system-ui, sans-serif",
                      textDecoration: "none",
                      transition: "color 150ms ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#F5ECD7")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(var(--on-dark-rgb),0.6)")}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services column */}
          <div>
            <p
              style={{
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: "0.8125rem",
                letterSpacing: "var(--footer-heading-tracking, 0.1em)",
                textTransform: "var(--eyebrow-transform)" as const,
                fontFamily: "var(--font-body), system-ui, sans-serif",
                marginBottom: 16,
              }}
            >
              Services
            </p>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              {servicePages.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    style={{
                      color: "rgba(var(--on-dark-rgb),0.6)",
                      fontSize: "0.875rem",
                      fontFamily: "var(--font-body), system-ui, sans-serif",
                      textDecoration: "none",
                      transition: "color 150ms ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#F5ECD7")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(var(--on-dark-rgb),0.6)")}
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Service Areas column */}
          <div>
            <p
              style={{
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: "0.8125rem",
                letterSpacing: "var(--footer-heading-tracking, 0.1em)",
                textTransform: "var(--eyebrow-transform)" as const,
                fontFamily: "var(--font-body), system-ui, sans-serif",
                marginBottom: 16,
              }}
            >
              Service Areas
            </p>
            <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              {cities.map((city) => (
                <li key={city.citySlug}>
                  <Link
                    href={cityPath(city.citySlug)}
                    style={{
                      color: "rgba(var(--on-dark-rgb),0.6)",
                      fontSize: "0.875rem",
                      fontFamily: "var(--font-body), system-ui, sans-serif",
                      textDecoration: "none",
                      transition: "color 150ms ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#F5ECD7")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(var(--on-dark-rgb),0.6)")}
                  >
                    {city.cityName}, CA
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hours + Compliance column */}
          <div>
            <p
              style={{
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: "0.8125rem",
                letterSpacing: "var(--footer-heading-tracking, 0.1em)",
                textTransform: "var(--eyebrow-transform)" as const,
                fontFamily: "var(--font-body), system-ui, sans-serif",
                marginBottom: 16,
              }}
            >
              Hours
            </p>
            <p
              style={{
                color: "rgba(var(--on-dark-rgb),0.6)",
                fontSize: "0.875rem",
                fontFamily: "var(--font-body), system-ui, sans-serif",
                marginBottom: 4,
              }}
            >
              Mon–Sat, 7am–8pm
            </p>
            <p
              style={{
                color: "rgba(var(--on-dark-rgb),0.4)",
                fontSize: "0.8125rem",
                fontFamily: "var(--font-body), system-ui, sans-serif",
                marginBottom: 24,
              }}
            >
              After-hours calls returned next morning
            </p>
            <p
              style={{
                color: "#FFFFFF",
                fontWeight: 700,
                fontSize: "0.8125rem",
                letterSpacing: "var(--footer-heading-tracking, 0.1em)",
                textTransform: "var(--eyebrow-transform)" as const,
                fontFamily: "var(--font-body), system-ui, sans-serif",
                marginBottom: 10,
              }}
            >
              Licensing
            </p>
            <p
              style={{
                color: "rgba(var(--on-dark-rgb),0.5)",
                fontSize: "0.8125rem",
                fontFamily: "var(--font-body), system-ui, sans-serif",
                lineHeight: 1.7,
              }}
            >
              {siteConfig.footer.licensingLines.map((line, i) => (
                <Fragment key={line}>
                  {i > 0 && <br />}
                  {line}
                </Fragment>
              ))}
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className="container-site"
        style={{
          borderTop: "1px solid rgba(255,255,255,0.08)",
          paddingTop: 16,
          paddingBottom: 20,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <p
          style={{
            color: "rgba(var(--on-dark-rgb),0.35)",
            fontSize: "0.75rem",
            fontFamily: "var(--font-body), system-ui, sans-serif",
          }}
        >
          &copy; {year} {siteConfig.siteName}. Licensed &amp; Insured &middot;{" "}
          {siteConfig.city}, {siteConfig.state}
        </p>
        <p
          style={{
            color: "rgba(var(--on-dark-rgb),0.35)",
            fontSize: "0.75rem",
            fontFamily: "var(--font-body), system-ui, sans-serif",
          }}
        >
          {siteConfig.footer.bottomTagline}
        </p>
      </div>
    </footer>
  );
}
