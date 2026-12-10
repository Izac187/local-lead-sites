import type { SiteConfig } from "@/lib/siteConfig.types";

// Design system: config/sites/hanford-welding/DESIGN.md ("Heat Tint").
// theme tokens below are injected as CSS custom properties by app/layout.tsx.
//
// TODO owner-input before any production deploy: phone, phoneHref, email are placeholders,
// and hanfordwelding.com is not bought yet (free on 2026-12-10).

const hanfordWeldingConfig = {
  niche: "Welding",
  city: "Hanford",
  state: "CA",
  county: "Kings County",
  stateAbbr: "CA",

  siteName: "Hanford Welding Pros",
  tagline: "Hanford Mobile Welding — Farm & Equipment Repair · Licensed & Insured",
  description:
    "Mobile welding in Hanford, CA and Kings County. Farm equipment repair, trailer and hitch repair, irrigation pipe, gates and corrals, custom fabrication. Licensed and insured. We come to the field, yard or shop.",
  phone: "(559) 555-0100",
  phoneHref: "tel:+15595550100",
  email: "leads@hanfordwelding.com",
  domain: "hanfordwelding.com",

  address: {
    city: "Hanford",
    state: "CA",
    zip: "93230",
  },

  serviceArea: ["Hanford", "Lemoore", "Corcoran", "Armona", "Stratford", "Kettleman City"],

  services: [
    {
      title: "Farm Equipment Repair",
      description:
        "Cracked frames, broken hitch points, worn buckets and tillage tools welded where the machine sits. Steel, cast and hardfacing.",
      responseFact: "30-minute callback, Mon–Sat, 7am–8pm",
    },
    {
      title: "Trailer & Hitch Repair",
      description:
        "Frames, tongues, couplers, ramps, fenders and spring hangers on stock, flatbed, cotton and utility trailers.",
      responseFact: "30-minute callback, Mon–Sat, 7am–8pm",
    },
    {
      title: "Irrigation & Pipe Welding",
      description:
        "Steel and aluminum mainline, pump stands, risers, valve boxes and standpipes repaired on site so the set keeps running.",
      responseFact: "30-minute callback, Mon–Sat, 7am–8pm",
    },
    {
      title: "Gates, Corrals & Custom Fab",
      description:
        "Ranch gates, pipe corrals, loading chutes, equipment racks and brackets built to your measurements, on your ground.",
      responseFact: "Written quote within 48 hours",
    },
  ],

  hero: {
    eyebrow: "Kings County mobile welding",
    headlineLines: ["Broke down?", "We weld it"],
    emberLine: "where it sits.",
    subcopy:
      "Licensed and insured mobile welding for Kings County farms, dairies and shops. Call back in 30 minutes or less — Mon–Sat, 7am–8pm. The rig comes to your field, yard or shop.",
    bullets: [
      "Farm equipment, trailers, irrigation pipe, gates",
      "Steel, stainless, aluminum and cast iron",
      "Self-powered rig — no shop power needed",
      "Serving Hanford, Lemoore, Corcoran & more",
    ],
    formEyebrow: "Mon–Sat, 7am–8pm",
    formHeading: "Get a welder out",
    formSubcopy: "Tell us what broke. We call back in 30 minutes or less, Mon–Sat 7am–8pm.",
  },

  faqs: [
    {
      q: "How much does mobile welding cost in Hanford?",
      a: "Most mobile welding in Kings County is billed by the hour plus a service call that covers travel and setup. Small repairs often land between $200 and $500; larger equipment repairs and fabrication run from $500 into the low thousands. Use the estimator above for a range on your job.",
    },
    {
      q: "Can you come out to the field?",
      a: "Yes. The rig carries its own engine-driven welder, torch and grinder, so it works in a field, an orchard row, a dairy lane or a yard with no power. Tell us where the machine is and how to reach it when you call.",
    },
    {
      q: "What metals can you weld?",
      a: "Mild steel, high-strength steel, stainless, aluminum and most cast iron. Tell us what the part is made of if you know; a photo of the break helps us bring the right rod, wire and filler.",
    },
    {
      q: "Are you licensed and insured in California?",
      a: "Yes. Work is done by California Contractors State License Board (CSLB) C-60 welding contractors carrying general liability and workers' compensation. Certificate of insurance available on request.",
    },
    {
      q: "What happens if I call after business hours?",
      a: "Leave a message or submit the form — we call back first thing the next business day. Our callback promise is Mon–Sat, 7am–8pm. After-hours breakdowns get priority in the morning queue.",
    },
  ],

  geo: {
    latitude: 36.32744,
    longitude: -119.64568,
  },

  footer: {
    brandLead: "Hanford",
    brandEmphasis: "Welding",
    brandTail: "Pros",
    blurb: "Licensed and insured mobile welding for Kings County farms, dairies and shops. Fast callbacks, written quotes.",
    licensingLines: [
      "CA CSLB C-60 Welding License",
      "General Liability + Workers' Comp",
      "Self-powered mobile rig",
      "Steel, stainless, aluminum and cast iron",
    ],
    bottomTagline: "Services fulfilled by licensed C-60 partner contractors · Serving Kings County",
  },

  theme: {
    fonts: "hanford-welding",
    colors: {
      bg: "#E8ECEF", surface: "#F8FAFB", dark: "#1B242E", darkMid: "#27333F",
      accent: "#1556C0", accentHover: "#0F449C",
      accentOnDark: "#8DBBFF", accentOnDarkHover: "#A9CCFF", onAccentOnDark: "#0D1620",
      gold: "#E2B23C", heat: "#E2B23C", heatInk: "#2A1E00", figureOnDark: "#8DBBFF", text: "#111A23", muted: "#4C5A68", mutedLight: "#7D8B98", border: "#C9D2DA",
      onDarkRgb: "232,236,239", accentRgb: "141,187,255",
    },
    radius: { sm: "2px", md: "4px", lg: "6px", xl: "6px" },
    display: { weight: 700, tracking: "0.005em", xl: "clamp(3rem, 8vw, 5.25rem)", lg: "clamp(2.1rem, 4.4vw, 3rem)" },
    eyebrow: { transform: "uppercase", tracking: "0.12em" },
    hero: "dark-split",
    serviceNumerals: false,
    trustBarIcons: false,
  },

  pricing: {
    flatFeePerMonth: 350,
    perLeadAboveThreshold: 150,
    threshold: 3,
    setupFee: 500,
    freeLeadDays: 30,
  },

  calculator: {
    inputs: [
      {
        id: "jobType",
        label: "Job Type",
        type: "select" as const,
        options: [
          { value: "ag", label: "Farm equipment repair" },
          { value: "trailer", label: "Trailer or hitch" },
          { value: "pipe", label: "Irrigation pipe or pump stand" },
          { value: "gate", label: "Gate, corral or fence" },
          { value: "fab", label: "Custom fabrication" },
        ],
      },
      {
        id: "thickness",
        label: "Material",
        type: "select" as const,
        options: [
          { value: "thin", label: "Thin — sheet, tube, light pipe" },
          { value: "medium", label: "Medium — up to 3/8 in. plate" },
          { value: "heavy", label: "Heavy — 1/2 in. plate and up, cast" },
        ],
      },
      {
        id: "weldInches",
        label: "Weld Length",
        type: "number" as const,
        unitLabel: "Approx. weld length (inches)",
        min: 2,
        max: 240,
        step: 2,
      },
      {
        id: "location",
        label: "Where Is It?",
        type: "select" as const,
        options: [
          { value: "hanford", label: "Hanford / Armona" },
          { value: "lemoore", label: "Lemoore" },
          { value: "corcoran", label: "Corcoran / Stratford" },
          { value: "far", label: "Kettleman City / elsewhere in county" },
        ],
      },
    ],
    estimator: {
      kind: "formula" as const,
      base: 180,
      terms: [
        { inputId: "weldInches", perUnit: 12 },
        { inputId: "jobType", multipliers: { ag: 1.25, trailer: 1.0, pipe: 1.1, gate: 0.9, fab: 1.3 } as Record<string, number> },
        { inputId: "thickness", multipliers: { thin: 0.9, medium: 1.0, heavy: 1.35 } as Record<string, number> },
        { inputId: "location", multipliers: { hanford: 1.0, lemoore: 1.05, corcoran: 1.1, far: 1.2 } as Record<string, number> },
      ],
    },
    laborNote:
      "Estimates reflect Kings County mobile welding rates and include the service call. Final price depends on access, metal, prep and whether parts or steel are needed.",
  },

  hours: "Mon–Sat, 7am–8pm",

  schema: {
    type: "LocalBusiness",
    priceRange: "$$",
    hours: "Mo-Sa 07:00-20:00",
  },

  seo: {
    primaryKeyword: "mobile welding Hanford CA",
    secondaryKeywords: [
      "farm equipment welding Hanford CA",
      "agricultural welding Kings County",
      "trailer repair welding Hanford",
      "emergency welder near me Hanford",
    ],
  },

  metaSuffix: "Mobile Welding & Farm Equipment Repair",
  googleVerification: "",

  nicheLower: "welding",
  licenseClass: "C-60",

  templates: {
    callbackSub:
      "A licensed welder will call you back within 30 minutes during business hours (Mon–Sat, 7am–8pm).",
    locationsHub: {
      metaTitle: "Mobile Welding Service Areas — Kings County | Hanford Welding Pros",
      metaDescription:
        "Hanford Welding Pros sends a mobile welding rig to Hanford, Lemoore, Corcoran, Armona, Stratford, Kettleman City and the farm ground between them. Licensed C-60 contractor.",
      heading: "Mobile Welding Service Areas — Kings County",
      blurb:
        "Licensed and insured mobile welding across Hanford and the surrounding Kings County farm ground. Call back in 30 minutes or less, Mon–Sat, 7am–8pm.",
      ctaHeading: "Need a welder at your place?",
    },
    blogIndex: {
      metaTitle: "Welding & Equipment Repair Guides for Kings County | Hanford Welding Pros",
      metaDescription:
        "Mobile welding costs, field-repair decisions and pre-harvest checks for Kings County growers, dairies and shops. Written by licensed C-60 welding contractors.",
      ogTitle: "Hanford Welding Blog — Costs, Repairs & Field Guides",
      ogDescription:
        "Practical welding and equipment repair advice for Kings County farms. Cost breakdowns, repair-or-replace calls and pre-harvest checklists.",
      jsonLdName: "Hanford Welding Pros — Welding & Repair Guides",
      jsonLdDescription: "Practical welding and equipment repair advice for Kings County farms and shops.",
      breadcrumbLabel: "Welding Blog",
      headingPrefix: "Welding & Repair Guides for",
      headingHighlight: "Kings County",
      blurb:
        "Cost breakdowns, repair-or-replace calls and pre-harvest checks from the licensed C-60 welders who fix this equipment every week.",
      ctaHeading: "Ready to talk to a welder?",
      ctaSub: "Written quotes, fast callbacks. Licensed C-60, insured.",
    },
    blogPost: {
      formHeading: "Get a Welder Out — Free Quote",
    },
    servicePage: {
      coverageNoteSuffix: "surrounding Kings County farm ground. Mon–Sat, 7am–8pm.",
    },
    locationPage: {
      metaTitle: "Mobile Welding {city}, CA | Farm & Equipment Repair | Hanford Welding Pros",
      metaDescription:
        "Mobile welder in {city}, CA. Farm equipment, trailer, irrigation pipe and gate repair, plus custom fabrication. Serving {zips}. Call (559) 555-0100.",
      ogTitle: "Mobile Welding in {city}, CA",
      ogDescription:
        "On-site welding and equipment repair in {city}, CA. Self-powered rig, licensed and insured. Fast callbacks.",
      offerCatalogName: "Welding Services in {city}",
      heroTitlePrefix: "Mobile Welding in",
      heroBlurb:
        "Serving {city} (ZIP: {zips}) and {county}. Licensed C-60 welding contractor. The rig comes to you — Mon–Sat 7am–8pm.",
      climateHeading: "Welding in {city} — What You Need to Know",
      climateSentence:
        "Summer highs in {city} reach {temp}°F right when harvest runs hardest, and that is when frames crack and wear parts give out. A machine down for a day in season costs far more than the repair. We bring a self-powered rig to the field so the piece gets welded where it sits instead of waiting on a trailer and a shop slot.",
      servicesHeading: "Welding Services in {city}",
      faqHeading: "Frequently Asked — {city} Welding",
      faqs: [
        {
          q: "Do you offer mobile welding in {city}, CA?",
          a: "Yes. Hanford Welding Pros serves {city} (ZIP {zips}) for farm equipment repair, trailer and hitch repair, irrigation pipe, gates and corrals, and custom fabrication. Mon–Sat, 7am–8pm.",
        },
        {
          q: "How quickly can a welder get to {city}?",
          a: "We call back within 30 minutes during business hours (Mon–Sat, 7am–8pm) and schedule the rig on that call. {city} is approximately {drive} from our {hub} base.",
        },
        {
          q: "What kind of welding work is common around {city}?",
          a: "{note} We quote every job in writing before work starts.",
        },
      ],
    },
  },

  pages: {
    home: {
      metaTitle: "Hanford Welding Pros | Mobile Welding Hanford CA",
      responseFactLabel: "Response time",
      faqHeading: "What Growers and Shops Ask",
      alertStrip: { label: "Equipment down", text: "Mobile welding in Hanford, Lemoore and Corcoran. Call back in 30 minutes, Mon–Sat, 7am–8pm.", linkLabel: "Call now" },
      trustBar: [
        { label: "Licensed & Insured", sub: "CA CSLB C-60" },
        { label: "30-Min Callback", sub: "Mon–Sat, 7am–8pm" },
        { label: "We Come to You", sub: "Field, yard or shop" },
        { label: "Written Quotes", sub: "Before work starts" },
      ],
      servicesHeading: "Mobile Welding in Kings County",
      estimatorHeading: "What Will the Weld Cost in Hanford?",
      estimatorSubcopy:
        "Kings County mobile rates with the service call included, not a national average. Get a realistic range in 30 seconds — before you talk to anyone.",
      estimatorSteps: ["Pick the job", "Size the weld", "See your estimate"],
    },
    about: {
      metaTitle: "About Hanford Welding Pros | Licensed C-60 Mobile Welding Hanford CA",
      metaDescription:
        "Hanford Welding Pros is a licensed, insured C-60 mobile welding service for Kings County, CA. Farm equipment, trailers, irrigation pipe, gates and fabrication. Call (559) 555-0100.",
      paragraphs: [
        "We're a mobile welding service based in Hanford, California. We work for growers, dairies, haulers, shops and homeowners across Kings County.",
        "Kings County runs on equipment, and equipment breaks at the worst time: a cracked header frame in the middle of harvest, a trailer tongue that lets go on the way to the gin, a mainline split the night before a set. Hauling a machine to a shop costs a day you do not have. We bring the shop to the machine.",
        "Every job gets a written quote, a straight answer on whether the part is worth repairing, and a direct line to the welder doing the work. No padded hours, no surprise charges for travel that was never mentioned.",
      ],
      badges: [
        { label: "Licensed", detail: "CSLB C-60, California" },
        { label: "Insured", detail: "General Liability + Workers' Comp" },
        { label: "Mobile", detail: "Self-powered rig, on-site repair" },
      ],
    },
    services: {
      metaTitle: "Welding Services Hanford CA | Farm, Trailer, Pipe & Fab | Hanford Welding Pros",
      metaDescription:
        "Mobile welding services in Hanford, CA: farm equipment repair, emergency field welding, trailer and hitch repair, irrigation pipe, gates and corrals, custom fabrication. Licensed C-60.",
      heading: "Welding Services in Hanford, CA",
      subheadPrefix: "Licensed C-60 contractor.",
      coverageNote: "All services available on site across Kings County and surrounding farm ground.",
    },
    contact: {
      metaTitle: "Contact Hanford Welding Pros | Mobile Welder Hanford CA",
      metaDescription:
        "Get a mobile welder in Hanford, CA. Call (559) 555-0100 or submit the quick form — a licensed welder calls back within 30 minutes, Mon–Sat 7am–8pm.",
    },
    calculator: {
      metaTitle: "Welding Cost Calculator — Hanford, CA",
      metaDescription:
        "Get a local mobile welding cost estimate for Hanford, CA. Prices reflect Kings County rates and include the service call.",
      heading: "Welding Job Cost Estimator — Hanford, CA",
      subcopy: "Estimates based on Kings County mobile welding rates, service call included. Results update instantly.",
      leadNote: "Estimates vary with access, metal and prep. A local welder will give you an exact number.",
    },
  },

  locationLanding: {
    slug: "hanford-welding",
    leadSource: "hanford-location",
    metaTitle: "Mobile Welding Hanford CA | Hanford Welding Pros",
    metaDescription:
      "Mobile welder serving Hanford, CA. Farm equipment repair, trailers, irrigation pipe, gates and custom fabrication. Licensed & insured. Fast callbacks.",
    canonicalPath: "/locations/hanford",
    h1: "Mobile Welding — Hanford, CA",
    heroSub:
      "On-site welding and equipment repair in Hanford, Lemoore, Corcoran and the Kings County farm ground between them. Licensed & insured.",
    ctaEstimateLabel: "Get a Cost Estimate",
    sectionHeading: "Why Kings County Needs a Welder Who Travels",
    bodyParagraphs: [
      "Kings County is one of California's major farm counties: dairies, cotton, tomatoes, alfalfa, almonds and pistachios, spread across ground that can be thirty minutes from the nearest shop. Almost everything that works that ground is steel, and steel fatigues, wears and cracks under load.",
      "The cost of a break is rarely the weld. It is the hours the harvester, the feed wagon or the pump sits idle while a crew waits. Loading a machine on a lowboy and hauling it to town can turn a two-hour repair into a two-day one, which is why most farm repairs here are done in the field.",
      "We work only in the Central Valley. The rig carries its own power, torch, grinder and a stock of steel, so most repairs are finished in one visit. When a part is past saving, we say so and tell you what a replacement or a fabricated piece will cost.",
    ],
    serviceAreaHeading: "Service Area",
    mapTitle: "Hanford CA map",
    mapEmbedSrc:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d51500!2d-119.645!3d36.327!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80953b0000000000%3A0x0!2sHanford%2C%20CA!5e0!3m2!1sen!2sus!4v1",
    faqHeading: "Frequently Asked Questions — Hanford Welding",
    faqs: [
      {
        q: "How much does a mobile welder charge in Hanford CA?",
        a: "Mobile welding in the Hanford area is usually billed hourly with a service call that covers travel and setup. Small repairs commonly total $200–$500. Heavy equipment repair, hardfacing and fabrication cost more because of time, prep and material. Use our calculator for a range on your job.",
      },
      {
        q: "Is it cheaper to bring the part to a shop?",
        a: "For a small part you can carry, sometimes. For anything bolted to a machine, the teardown, hauling and downtime usually cost more than the service call. We will tell you honestly which way is cheaper for your job.",
      },
      {
        q: "Can you weld cast iron and aluminum in the field?",
        a: "Yes, with the right process. Cast iron needs preheat and nickel rod and is not always a permanent repair; aluminum irrigation pipe is routine. Send a photo of the break and we will tell you what to expect before anyone drives out.",
      },
    ],
    formHeading: "Get a Welder Out in Hanford",
    formSub: "We call back within 30 minutes, Mon–Sat 7am–8pm.",
  },
} satisfies SiteConfig;

export default hanfordWeldingConfig;
