const { querySanity } = require("./sanity.cjs");
const { origin, renderIndex, renderPost, renderMessage } = require("./blog-html.cjs");
const categories = require("./blog-categories.json");
const legacy = process.env.BLOG_LEGACY_FALLBACK === "false" ? [] : require("./legacy-posts.json");

const RESERVED = Object.keys(categories);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const fields = `title, category, excerpt, publishedAt, "updatedAt": _updatedAt,
  "slug": slug.current, cover`;
const published = `_type == "blogPost" && defined(slug.current) && defined(title) &&
  category in $categories && dateTime(publishedAt) <= dateTime(now())`;
const listing = `*[${published}] | order(publishedAt desc, _updatedAt desc) { ${fields} }`;
const article = `*[${published} && slug.current == $slug] | order(_updatedAt desc)[0] { ${fields}, body }`;
const sitemapQuery = `*[${published}] { "slug": slug.current, category }`;

function isArticleSlug(slug) {
  return slug.length <= 80 && slugPattern.test(slug) && !Object.hasOwn(categories, slug);
}

function mergePosts(items) {
  const posts = new Map();
  for (const post of items) {
    if (typeof post.slug === "string" && isArticleSlug(post.slug) && !posts.has(post.slug)) {
      posts.set(post.slug, post);
    }
  }
  for (const post of legacy) {
    if (!posts.has(post.slug)) posts.set(post.slug, post);
  }
  return [...posts.values()];
}

function renderSitemap(posts) {
  const entries = mergePosts(posts);
  const activeCategories = new Set(entries.map((post) => post.category));
  const paths = ["/", "/about", "/contact", "/privacy", "/blog",
    ...RESERVED.filter((category) => activeCategories.has(category)).map((category) => `/blog/${category}`),
    ...entries.map((post) => `/blog/${post.slug}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((route) => `  <url><loc>${origin}${route}</loc></url>`).join("\n")}\n</urlset>\n`;
}

function reply(res, status, type, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", `${type}; charset=utf-8`);
  res.setHeader("Cache-Control", status === 200 ? "public, max-age=0, must-revalidate" : "no-store");
  if (status === 200) {
    res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=30, stale-while-revalidate=30");
  }
  return res.end(body);
}

function createBlogHandler(query = querySanity) {
  return async function blog(req, res) {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      res.statusCode = 405;
      return res.end();
    }
    const url = new URL(req.url, origin);
    const requestedRoute = (url.pathname === "/api/blog" ? url.searchParams.get("route") : url.pathname) || "";
    const route = requestedRoute.replace(/\/$/, "");
    if (route !== requestedRoute && /^\/blog(?:\/[a-z0-9-]+)?$/.test(route)) {
      res.statusCode = 308;
      res.setHeader("Location", route + url.search);
      return res.end();
    }
    const slug = route.startsWith("/blog/") ? route.slice("/blog/".length) : "";
    const params = { categories: RESERVED };

    try {
      if (route === "/sitemap.xml") {
        return reply(res, 200, "application/xml", renderSitemap(await query(sitemapQuery, params)));
      }

      const category = Object.hasOwn(categories, slug);
      if (route === "/blog" || category) {
        const posts = mergePosts(await query(listing, params));
        return reply(res, 200, "text/html", renderIndex(
          category ? posts.filter((post) => post.category === slug) : posts,
          category ? slug : "",
        ));
      }

      if (isArticleSlug(slug)) {
        const post = await query(article, { ...params, slug }) || legacy.find((item) => item.slug === slug);
        if (post) return reply(res, 200, "text/html", await renderPost(post));
      }

      return reply(res, 404, "text/html", renderMessage("Post not found", "This post may have moved or been removed.", "/blog"));
    } catch (error) {
      console.error("Could not load blog content:", error.message);
      res.setHeader("Retry-After", "30");
      if (route === "/sitemap.xml") {
        return reply(res, 503, "text/plain", "Sitemap temporarily unavailable.");
      }
      return reply(res, 503, "text/html", renderMessage("Blog temporarily unavailable", "Please try again in a moment.", "/blog"));
    }
  };
}

module.exports = { blog: createBlogHandler(), createBlogHandler, renderSitemap };
