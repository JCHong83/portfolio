import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { keyForAnySegment, keyForSegment, routes } from "@/i18n/routes";

/**
 * Maps public, translated URLs onto the internal [locale]/<route-key> folders:
 *
 *   /                   → /it
 *   /progetti/barbiere  → /it/projects/barbiere
 *   /en/work/barbiere   → /en/projects/barbiere
 *
 * Non-canonical URLs are redirected (308) so each page has exactly one address:
 *   /it/progetti → /progetti,  /en/progetti → /en/work,  /projects → /progetti
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl;
  const segs = url.pathname.split("/").filter(Boolean);

  let locale: Locale = defaultLocale;
  if (segs[0] && isLocale(segs[0])) {
    if (segs[0] === defaultLocale) {
      // The default language has no prefix.
      return redirect(request, "/" + segs.slice(1).join("/"));
    }
    locale = segs.shift() as Locale;
  }

  const first = segs[0];
  if (first !== undefined) {
    const key = keyForSegment(locale, first);
    if (key) {
      segs[0] = key;
    } else {
      // Right page, wrong language's segment (or the internal folder name)?
      const other = keyForAnySegment(first);
      if (other) {
        const prefix = locale === defaultLocale ? "" : `/${locale}`;
        const rest = segs.slice(1).join("/");
        return redirect(request, `${prefix}/${routes[other][locale]}${rest ? `/${rest}` : ""}`);
      }
      // Unknown: let [locale]/[...rest] render the localized 404.
    }
  }

  const target = url.clone();
  target.pathname = `/${locale}${segs.length ? `/${segs.join("/")}` : ""}`;
  return NextResponse.rewrite(target);
}

function redirect(request: NextRequest, pathname: string) {
  const target = request.nextUrl.clone();
  target.pathname = pathname.replace(/\/+$/, "") || "/";
  return NextResponse.redirect(target, 308);
}

export const config = {
  // Skip Next internals, API routes, admin, the Sanity studio (until Step 3) and files with an extension.
  matcher: ["/((?!_next|api|admin|studio|.*\\..*).*)"],
};
