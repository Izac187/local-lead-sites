import localFont from "next/font/local";

// Hanford Welding Pros faces (config/sites/hanford-welding/DESIGN.md), self-hosted latin
// subsets from Fontsource (OFL). Static weights: display 600/700, body 400/500/600.
// No mono face: calculator figures fall back to the display face.
// preload: false because lib/fonts.ts imports every site's fonts, and next/font would
// otherwise add these five preload links to Merced and Hanford HVAC pages too.
const display = localFont({
  src: [
    { path: "./fonts/barlow-condensed-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/barlow-condensed-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
  preload: false,
});

const body = localFont({
  src: [
    { path: "./fonts/barlow-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/barlow-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/barlow-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
  preload: false,
});

export const hanfordWeldingFontClassName = `${display.variable} ${body.variable}`;
