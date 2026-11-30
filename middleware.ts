import { NextRequest, NextResponse } from "next/server";

/** Pages that require a signed-in user. */
const PROTECTED_PAGES = ["/profile", "/post", "/mypost", "/dashboard", "/library", "/settings"];
const PROTECTED_PAGE_PATTERNS = [/^\/home\/[^/]+\/edit\/?$/];

/** API prefixes that require a signed-in user. */
const PROTECTED_API = ["/api/profile", "/api/post", "/api/notifications", "/api/upload", "/api/user/preferences"];

/** API paths under a protected prefix that are intentionally public. */
const PUBLIC_API_EXCEPTIONS = [/^\/api\/post\/[^/]+\/view$/];

/** Signed-in users are bounced away from these. */
const AUTH_PAGES = ["/signin", "/signup", "/password"];

function startsWithAny(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("session")?.value;

  try {
    // 1. Auth pages: already signed in → home
    if (startsWithAny(pathname, AUTH_PAGES)) {
      if (session) return NextResponse.redirect(new URL("/home", request.url));
      return NextResponse.next();
    }

    // 2. Protected API routes: respond with JSON 401 instead of an HTML redirect
    if (startsWithAny(pathname, PROTECTED_API) && !PUBLIC_API_EXCEPTIONS.some((rx) => rx.test(pathname))) {
      if (!session) {
        return NextResponse.json({ error: "Not authorized" }, { status: 401 });
      }
      const requestHeaders = new Headers(request.headers);
      const response = NextResponse.next({ request: { headers: requestHeaders } });
      response.headers.set("x-auth-user-middleware", session);
      return response;
    }

    // 3. Protected pages → sign in, remembering where the user wanted to go
    if (startsWithAny(pathname, PROTECTED_PAGES) || PROTECTED_PAGE_PATTERNS.some((rx) => rx.test(pathname))) {
      if (!session) {
        const url = new URL("/signin", request.url);
        url.searchParams.set("next", pathname);
        return NextResponse.redirect(url);
      }
      return NextResponse.next();
    }

    // 4. Admin area (role is verified server-side in the admin layout)
    if (pathname.startsWith("/admin")) {
      if (!session) return NextResponse.redirect(new URL("/error/other", request.url));
      return NextResponse.next();
    }

    return NextResponse.next();
  } catch (error) {
    console.error("Middleware error:", error);
    return NextResponse.redirect(new URL("/error/server", request.url));
  }
}

export const config = {
  matcher: [
    /*
     * Match everything except static files and Next internals.
     */
    "/((?!_next/static|_next/image|favicon|images|landing|profile/nopro|about/|editor/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|txt|xml)$).*)",
  ],
};
