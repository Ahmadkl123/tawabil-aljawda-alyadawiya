import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/")
    return NextResponse.redirect(
      new URL(
        request.cookies.get("lang")?.value === "ar" ? "/ar" : "/fr",
        request.url,
      ),
    );
  let response = NextResponse.next({ request });
  if (
    process.env.DATABASE_URL &&
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_PUBLISHABLE_KEY
  ) {
    const auth = createServerClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_PUBLISHABLE_KEY,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (items) => {
            items.forEach(({ name, value }) =>
              request.cookies.set(name, value),
            );
            response = NextResponse.next({ request });
            items.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options),
            );
          },
        },
      },
    );
    await auth.auth.getUser();
  }
  return response;
}
export const config = { matcher: ["/", "/fr/:path*", "/ar/:path*"] };
