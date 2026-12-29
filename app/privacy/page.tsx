import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.siteName} handles the details you share when you ask for a quote or call.`,
  alternates: { canonical: `https://${siteConfig.domain}/privacy` },
};

const UPDATED = "December 28, 2026";

export default function PrivacyPage() {
  const { siteName, phone, phoneHref, email } = siteConfig;
  const sections: { heading: string; body: React.ReactNode[] }[] = [
    {
      heading: "What we collect",
      body: [
        "When you ask for a quote we collect what you type into the form: your name, your phone number, the service you need and your city.",
        "When you call the number on this site, our phone provider handles the call and logs your number and the time of the call. If nobody can answer and you leave a voicemail, that message is recorded so we can call you back.",
        "We also see anonymous visit statistics, such as which pages are viewed. These do not identify you and use no advertising cookies.",
      ],
    },
    {
      heading: "How we use it",
      body: [
        `${siteName} connects people with licensed local contractors. We use your details to answer your request and to pass it to a licensed contractor who serves your area, so they can contact you about the job.`,
        "We or that contractor may call or text you back about your request. We do not use your details for unrelated marketing.",
      ],
    },
    {
      heading: "Who we share it with",
      body: [
        "The licensed contractor who will handle your request.",
        "The companies that run this site for us: our web host, our email delivery service and our phone provider. They handle your details only to provide those services.",
        "We do not sell your personal information.",
      ],
    },
    {
      heading: "Your choices",
      body: [
        <>
          You can ask what we hold about you, ask us to correct it, or ask us to delete it. Call{" "}
          <a href={phoneHref} className="underline">
            {phone}
          </a>{" "}
          or email{" "}
          <a href={`mailto:${email}`} className="underline">
            {email}
          </a>
          .
        </>,
        "If you no longer want to be contacted about a request, tell us or the contractor and the calls and texts will stop.",
      ],
    },
    {
      heading: "Changes",
      body: ["If this policy changes, the new version will be posted on this page with a new date."],
    },
  ];

  return (
    <div className="px-4 py-12 bg-white min-h-screen">
      <div className="max-w-2xl mx-auto">
        <h1 className="font-display text-4xl text-gray-900 mb-2">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-8">Last updated {UPDATED}</p>
        {sections.map(({ heading, body }) => (
          <section key={heading} className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-3">{heading}</h2>
            {body.map((para, i) => (
              <p key={i} className="text-gray-700 leading-relaxed mb-3">
                {para}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
