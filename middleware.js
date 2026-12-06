export const config = {
  matcher: ["/:path*"],
};

const PAGES = new Set([
  "/",
  "/index.html",
  "/about",
  "/contact",
  "/privacy",
  "/404",
]);

const VARY = "Accept, Accept-Encoding";
const MARKDOWN = "text/markdown; charset=utf-8";
const NOT_FOUND = "# 404 Not Found\n\nReturn to https://kartikeysharmaks.in/.\n";

export default async function middleware(request) {
  const url = new URL(request.url);
  const { pathname } = url;
  const page = pathname.replace(/\/$/, "") || "/";
  const wantsMarkdown = request.headers.get("accept")?.includes("text/markdown");

  if (pathname === "/api/contact" && request.method === "POST") {
    return;
  }

  if (/^\/blog(?:\/[a-z0-9-]+)?\/index\.html$/.test(pathname)) {
    url.pathname = pathname.slice(0, -"/index.html".length);
    return Response.redirect(url, 308);
  }

  if (pathname === "/api/portfolio-content" || page === "/sitemap.xml" ||
      page === "/blog" || /^\/blog\/[^/]+$/.test(page)) {
    return;
  }

  if ((page === "/" || page === "/index.html") && wantsMarkdown) {
    const summary = new URL("/llms.txt", request.url);
    try {
      const response = await fetch(summary);
      if (response.ok) {
        return new Response(response.body, {
          headers: { "Content-Type": MARKDOWN, Vary: VARY },
        });
      }
    } catch {
      // The public Markdown URL remains available if the internal fetch fails.
    }
    return Response.redirect(summary, 307);
  }

  const isAsset = pathname.startsWith("/static/") ||
    /\.(?:css|ico|jfif|jpe?g|js|json|png|txt|webp|xml)$/.test(pathname);
  if (PAGES.has(page) || (page !== "/api" && !pathname.startsWith("/api/") && isAsset)) {
    return;
  }

  if (!wantsMarkdown) {
    try {
      const response = await fetch(new URL("/404.html", request.url));
      if (response.ok) {
        return new Response(response.body, {
          status: 404,
          headers: { "Content-Type": "text/html; charset=utf-8", Vary: VARY },
        });
      }
    } catch {
      // Keep the 404 status even if the HTML page cannot be fetched.
    }
  }
  return new Response(NOT_FOUND, {
    status: 404,
    headers: { "Content-Type": MARKDOWN, Vary: VARY },
  });
}
