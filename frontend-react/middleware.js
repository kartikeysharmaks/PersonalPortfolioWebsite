// Vercel Edge Middleware for Content Negotiation, OpenAPI, and Agent 404s
// https://www.kartikeysharmaks.in/

export const config = {
  matcher: ['/:path*'],
};

const MARKDOWN_404 = `# 404 Not Found

The requested resource does not exist on https://www.kartikeysharmaks.in.

Please refer to the following available resources:
- LLM Index: https://www.kartikeysharmaks.in/llms.txt
- OpenAPI Spec: https://www.kartikeysharmaks.in/openapi.json
- Agent Instructions: https://www.kartikeysharmaks.in/agent-instructions.txt
- Developer Portal: https://www.kartikeysharmaks.in/developers/
- Sitemap: https://www.kartikeysharmaks.in/sitemap.xml
- About: https://www.kartikeysharmaks.in/about/
- Contact: https://www.kartikeysharmaks.in/contact/
`;

const JSON_404 = JSON.stringify(
  {
    error: {
      code: "not_found",
      message: "The requested API endpoint was not found on this server.",
      status: 404,
      resolution: "Check the OpenAPI specification at https://www.kartikeysharmaks.in/openapi.json or consult https://www.kartikeysharmaks.in/developers/.",
    },
  },
  null,
  2
);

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
  '/openapi.json',
  '/api/openapi.json',
  '/api/openapi.yaml',
  '/api/profile.json',
  '/api/skills.json',
  '/api/projects.json',
  '/api/contact.json',
  '/api/travel.json',
  '/sitemap.xml',
  '/robots.txt',
  '/manifest.json',
  '/404.html',
  '/agent-pages.css',
]);

export default async function middleware(request) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const accept = request.headers.get('accept') || '';
  const wantsMarkdown = accept.includes('text/markdown');
  const wantsJson = accept.includes('application/json');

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

    return Response.redirect(new URL('/llms.txt', request.url), 307);
  }

  // 2. OpenAPI Spec Alias (/openapi.json -> /api/openapi.json)
  if (pathname === '/openapi.json') {
    try {
      const specUrl = new URL('/openapi.json', request.url);
      const res = await fetch(specUrl);
      if (res.ok) {
        const text = await res.text();
        return new Response(text, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Vary': 'Accept, Accept-Encoding',
          },
        });
      }
    } catch (_) {}
  }

  // 3. Static asset check
  const isStatic =
    pathname.startsWith('/static/') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.jpg') ||
    pathname.endsWith('.webp') ||
    pathname.endsWith('.jfif') ||
    pathname.endsWith('.ico') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.json') ||
    pathname.endsWith('.yaml');

  const isKnown = KNOWN_PATHS.has(pathname) || isStatic;

  // 4. Handle Nonexistent Paths
  if (!isKnown) {
    // API routes return structured JSON error
    if (pathname.startsWith('/api/') || wantsJson) {
      return new Response(JSON_404, {
        status: 404,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Vary': 'Accept, Accept-Encoding',
        },
      });
    }

    // Agent probes requesting Markdown return Markdown 404
    if (wantsMarkdown) {
      return new Response(MARKDOWN_404, {
        status: 404,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': 'Accept, Accept-Encoding',
        },
      });
    }

    // Browser navigation returns 404 HTML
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

  return undefined;
}
