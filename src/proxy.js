
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function proxy(request) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  const isLoginPage = pathname === "/login";

  const isProtectedApi =
    pathname.startsWith("/api/events") ||
    pathname.startsWith("/api/detect-sqli") ||
    pathname.startsWith("/api/detect-bruteforce");

  const isProtectedPage =
    pathname === "/" ||
    pathname.startsWith("/threat-monitor") ||
    pathname.startsWith("/attack-analysis");

  const adminEmail = process.env.CLOUDSENTRY_ADMIN_EMAIL;

  const isAdmin =
    user &&
    adminEmail &&
    user.email?.toLowerCase() === adminEmail.toLowerCase();

  if (isProtectedApi && !isAdmin) {
    return NextResponse.json(
      { success: false, message: "Unauthorized access." },
      { status: user ? 403 : 401 }
    );
  }

  if (isProtectedPage && !isAdmin) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoginPage && isAdmin) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (isLoginPage && user && !isAdmin) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
