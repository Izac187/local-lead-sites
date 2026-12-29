import { NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/lib/config";
import { tokenMatches } from "@/lib/health";
import { freshReport } from "@/lib/report/load";
import { pushText } from "@/lib/report/push";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Monday notification, called by the Vercel schedule in vercel.json. Sends one ntfy push
 * with the headline numbers and a link to /report. Answers 404 unless this project has
 * CRON_SECRET and NTFY_TOPIC and the caller sent the secret, so it is absent on the
 * other site projects.
 */
export async function GET(req: NextRequest) {
  const { CRON_SECRET, NTFY_TOPIC } = process.env;
  if (!CRON_SECRET || !NTFY_TOPIC || !tokenMatches(`Bearer ${CRON_SECRET}`, req.headers.get("authorization"))) {
    return new NextResponse("Not found", { status: 404 });
  }
  const res = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
    method: "POST",
    headers: { Title: "Lead sites report", Click: `https://${siteConfig.domain}/report` },
    body: pushText(await freshReport()),
    signal: AbortSignal.timeout(15_000),
  });
  return NextResponse.json({ sent: res.ok }, { status: res.ok ? 200 : 502, headers: { "Cache-Control": "no-store" } });
}
