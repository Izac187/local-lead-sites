import { NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/lib/config";
import { emailKeyState, healthReport, tokenMatches } from "@/lib/health";

export const dynamic = "force-dynamic";

/**
 * Health flags for the watchdog (scripts/watchdog.mjs). Answers only to a caller that
 * sends WATCHDOG_TOKEN in the x-watchdog-token header; otherwise 404, as if absent.
 */
export async function GET(req: NextRequest) {
  if (!tokenMatches(process.env.WATCHDOG_TOKEN, req.headers.get("x-watchdog-token"))) {
    return new NextResponse("Not found", { status: 404 });
  }
  const email = await emailKeyState(process.env.RESEND_API_KEY);
  return NextResponse.json(healthReport(process.env, email, siteConfig.domain), {
    headers: { "Cache-Control": "no-store" },
  });
}
