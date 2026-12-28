import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/home",
  "/dashboard",
  "/analytics",
  "/history",
  "/create",
  "/session",
  "/admin",
];

// Retired Indian exam verticals removed in Oct 2026 — return true HTTP 410 Gone
// at the edge instead of letting Next.js stream HTTP 200 soft-404s.
const RETIRED_EXACT_PATHS = new Set([
  "/blog/jee-main-physics-formula-traps-revision-guide",
  "/blog/physics-of-forgetting-jee-neet",
  "/blog/cat-quantitative-aptitude-speed-and-remainder-traps",
]);

const RETIRED_PREFIXES = [
  "/practice/cat",
  "/practice/clat",
  "/practice/gate",
  "/practice/jee-main",
  "/practice/neet",
  "/practice/upsc-cse",
  "/practice/ca-foundation",
  "/insights/cat",
  "/insights/clat",
  "/insights/gate",
  "/insights/jee-main",
  "/insights/neet",
  "/insights/upsc-cse",
  "/insights/ca-foundation",
  "/api/knowledge/cat",
  "/api/knowledge/clat",
  "/api/knowledge/gate",
  "/api/knowledge/jee-main",
  "/api/knowledge/neet",
  "/api/knowledge/upsc-cse",
  "/api/knowledge/ca-foundation",
];

function isRetiredPath(pathname: string): boolean {
  const normalized = pathname.toLowerCase();
  if (RETIRED_EXACT_PATHS.has(normalized)) return true;
  return RETIRED_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

interface CookieToSet {
  name: string;
  value: string;
  options?: Record<string, unknown>;
}

export async function proxy(request: NextRequest) {
  if (isRetiredPath(request.nextUrl.pathname)) {
    return new NextResponse(
      "410 Gone — This exam track has been permanently retired. Browse active exam prep at https://www.acetheprep.com/practice",
      {
        status: 410,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-Robots-Tag": "noindex, follow",
          "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    request.nextUrl.pathname.startsWith(prefix)
  );

  // If this route is public (e.g. /, /practice/*, /insights/*, /blog/*),
  // do not invoke remote Supabase auth network calls on edge/compute. Pass through immediately.
  if (!isProtected) {
    return response;
  }

  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseUrl =
    rawUrl && (rawUrl.startsWith("http://") || rawUrl.startsWith("https://"))
      ? rawUrl
      : undefined;
  const rawKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseAnonKey =
    rawKey && !rawKey.startsWith("[") && rawKey.length > 10
      ? rawKey
      : undefined;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (isProtected) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/";
      redirectUrl.search = "";
      return NextResponse.redirect(redirectUrl);
    }
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // getUser() validates the auth token with Supabase and refreshes expired sessions
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtected && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/setup";
    redirectUrl.search = "";
    redirectUrl.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    const redirectResponse = NextResponse.redirect(redirectUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: [
    "/home/:path*",
    "/dashboard/:path*",
    "/analytics/:path*",
    "/history/:path*",
    "/create/:path*",
    "/session/:path*",
    "/edit/:path*",
    "/admin/:path*",
    "/practice/cat/:path*",
    "/practice/cat",
    "/practice/clat/:path*",
    "/practice/clat",
    "/practice/gate/:path*",
    "/practice/gate",
    "/practice/jee-main/:path*",
    "/practice/jee-main",
    "/practice/neet/:path*",
    "/practice/neet",
    "/practice/upsc-cse/:path*",
    "/practice/upsc-cse",
    "/practice/ca-foundation/:path*",
    "/practice/ca-foundation",
    "/insights/cat/:path*",
    "/insights/cat",
    "/insights/clat/:path*",
    "/insights/clat",
    "/insights/gate/:path*",
    "/insights/gate",
    "/insights/jee-main/:path*",
    "/insights/jee-main",
    "/insights/neet/:path*",
    "/insights/neet",
    "/insights/upsc-cse/:path*",
    "/insights/upsc-cse",
    "/insights/ca-foundation/:path*",
    "/insights/ca-foundation",
    "/api/knowledge/cat/:path*",
    "/api/knowledge/clat/:path*",
    "/api/knowledge/gate/:path*",
    "/api/knowledge/jee-main/:path*",
    "/api/knowledge/neet/:path*",
    "/api/knowledge/upsc-cse/:path*",
    "/api/knowledge/ca-foundation/:path*",
    "/blog/jee-main-physics-formula-traps-revision-guide",
    "/blog/physics-of-forgetting-jee-neet",
    "/blog/cat-quantitative-aptitude-speed-and-remainder-traps",
  ],
};
