// Vercel Edge Middleware for Content Negotiation and Agent 404s
// https://www.kartikeysharmaks.in/

export const config = {
  matcher: ['/:path*'],
};

const MARKDOWN_404 = `# 404 Not Found

The requested resource does not exist on https://www.kartikeysharmaks.in.

Please refer to the following available resources:
- LLM Index: https://www.kartikeysharmaks.in/llms.txt
- Agent Instructions: https://www.kartikeysharmaks.in/agent-instructions.txt
- Developer Portal: https://www.kartikeysharmaks.in/developers/
- Sitemap: https://www.kartikeysharmaks.in/sitemap.xml
- About: https://www.kartikeysharmaks.in/about/
- Contact: https://www.kartikeysharmaks.in/contact/
`;

const KNOWN_PATHS = new Set([
  '/',
  '/index.html',
  '/about',
  '/about/',
  '/contact',
  '/contact/',
  '/privacy',
  '/privacy/',
  '/developers',
  '/developers/',
  '/blog',
  '/blog/',
  '/blog/building-accessible-react-interfaces',
  '/blog/building-accessible-react-interfaces/',
  '/blog/travel-notes-from-uttarakhand',
  '/blog/travel-notes-from-uttarakhand/',
  '/llms.txt',
  '/agent-instructions.txt',
  '/sitemap.xml',
  '/robots.txt',
  '/manifest.json',
  '/api/profile.json',
  '/404.html',
  '/agent-pages.css',
]);

export default async function middleware(request) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const accept = request.headers.get('accept') || '';
  const wantsMarkdown = accept.includes('text/markdown');

  // 1. Content Negotiation on Homepage
  // Accept: text/markdown -> return llms.txt content as text/markdown
  if ((pathname === '/' || pathname === '/index.html') && wantsMarkdown) {
    try {
      const llmsUrl = new URL('/llms.txt', request.url);
      const res = await fetch(llmsUrl);
      if (res.ok) {
        const text = await res.text();
        return new Response(text, {
          status: 200,
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Vary': 'Accept, Accept-Encoding',
          },
        });
      }
    } catch (_) {}

    // Fallback redirect if fetch failed
    return Response.redirect(new URL('/llms.txt', request.url), 307);
  }

  // 2. Agent-friendly 404s for Nonexistent Paths
  const isStatic =
    pathname.startsWith('/static/') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.jpg') ||
    pathname.endsWith('.webp') ||
    pathname.endsWith('.jfif') ||
    pathname.endsWith('.ico') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.json');

  const isKnown = KNOWN_PATHS.has(pathname) || isStatic;

  if (!isKnown) {
    // If agent asks for markdown on nonexistent path, return 404 with markdown body
    if (wantsMarkdown) {
      return new Response(MARKDOWN_404, {
        status: 404,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': 'Accept, Accept-Encoding',
        },
      });
    }

    // For standard clients probing nonexistent paths, return real 404 with HTML error page
    try {
      const notFoundUrl = new URL('/404.html', request.url);
      const res = await fetch(notFoundUrl);
      if (res.ok) {
        const text = await res.text();
        return new Response(text, {
          status: 404,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Vary': 'Accept, Accept-Encoding',
          },
        });
      }
    } catch (_) {}

    return new Response(MARKDOWN_404, {
      status: 404,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Vary': 'Accept, Accept-Encoding',
      },
    });
  }

  // Allow known static routes and HTML to continue normally
  return undefined;
}
