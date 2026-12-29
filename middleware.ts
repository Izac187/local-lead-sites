import { NextRequest, NextResponse } from "next/server";
import { passwordMatches } from "@/lib/report/auth";

// Guards the private report page. Only the site project that sets REPORT_PASSWORD
// has the page at all; everywhere else it answers 404, as if absent.
export const config = { matcher: ["/report/:path*"] };

export function middleware(req: NextRequest) {
  const password = process.env.REPORT_PASSWORD;
  if (!password) return new NextResponse("Not found", { status: 404 });
  if (passwordMatches(password, req.headers.get("authorization"))) return NextResponse.next();
  return new NextResponse("Password required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Lead sites report", charset="UTF-8"', "Cache-Control": "no-store" },
  });
}
