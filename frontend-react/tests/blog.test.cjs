const assert = require("node:assert/strict");
const test = require("node:test");
const { createBlogHandler } = require("../server/blog.cjs");
const { querySanity } = require("../server/sanity.cjs");

const post = {
  slug: "react-notes",
  category: "tech",
  title: "New React notes",
  excerpt: "What I learned this week.",
  publishedAt: "2026-12-01T09:00:00.000Z",
  updatedAt: "2026-12-02T09:00:00.000Z",
  body: [{
    _type: "block", style: "h2", children: [{ _type: "span", text: "What changed" }],
  }, {
    _type: "blogCode", language: "JavaScript", code: '<script>alert("example")</script>',
  }],
};

async function get(handler, url) {
  const result = { statusCode: 200, headers: {} };
  await handler({ method: "GET", url }, Object.assign(result, {
    setHeader(name, value) { result.headers[name] = value; },
    end(body) { result.body = body; },
  }));
  return result;
}

test("index and category pages include published posts on the next request", async () => {
  let posts = [];
  const handler = createBlogHandler(async (query, params) => {
    assert.match(query, /dateTime\(publishedAt\) <= dateTime\(now\(\)\)/);
    assert.deepEqual(params.categories, ["tech", "travel", "uttarakhand", "personal"]);
    return posts;
  });
  assert.doesNotMatch((await get(handler, "/blog")).body, /New React notes/);
  posts = [post];
  const tech = await get(handler, "/blog/tech");
  assert.equal(tech.statusCode, 200);
  assert.match(tech.body, /New React notes/);
  assert.match(tech.body, /canonical" href="https:\/\/kartikeysharmaks\.in\/blog\/tech"/);
  assert.match(tech.body, /href="\/blog\/tech" aria-current="page"/);
  assert.match(tech.body, /rel="icon" href="\/ks\.jfif"/);
  assert.doesNotMatch((await get(handler, "/blog/travel")).body, /New React notes/);
  const empty = await get(handler, "/blog/personal");
  assert.match(empty.body, /No posts in this category yet/);
  assert.match(empty.body, /content="noindex, follow"/);
});

test("article routes render searchable HTML and escape code examples", async () => {
  const handler = createBlogHandler(async (query, params) => {
    assert.match(query, /slug.current == \$slug/);
    assert.equal(params.slug, post.slug);
    return post;
  });
  const published = await get(handler, "/api/blog?route=/blog/react-notes");
  assert.equal(published.statusCode, 200);
  assert.match(published.body, /<h1>New React notes<\/h1>/);
  assert.match(published.body, /<h2>What changed<\/h2>/);
  assert.match(published.body, /"@type":"BlogPosting"/);
  assert.match(published.body, /&lt;script&gt;alert/);
  assert.doesNotMatch(published.body, /<script>alert/);
  assert.match(published.headers["Vercel-CDN-Cache-Control"], /s-maxage=30/);
});

test("legacy article URLs remain readable and missing posts return a true 404", async () => {
  const handler = createBlogHandler(async () => null);
  const legacy = await get(handler, "/blog/building-accessible-react-interfaces");
  assert.equal(legacy.statusCode, 200);
  assert.match(legacy.body, /Start with the document/);
  const missing = await get(handler, "/blog/unknown-post");
  assert.equal(missing.statusCode, 404);
  assert.match(missing.body, /robots" content="noindex, follow"/);
  assert.equal(missing.headers["Cache-Control"], "no-store");
});

test("sitemap includes new post URLs, deduplicates legacy entries, and skips invalid slugs", async () => {
  const handler = createBlogHandler(async () => [post, post, { slug: "tech" }, { slug: "<invalid>" }]);
  const sitemap = await get(handler, "/sitemap.xml");
  assert.equal(sitemap.statusCode, 200);
  assert.match(sitemap.headers["Content-Type"], /application\/xml/);
  assert.equal([...sitemap.body.matchAll(/\/blog\/react-notes</g)].length, 1);
  assert.equal([...sitemap.body.matchAll(/\/blog\/tech</g)].length, 1);
  assert.doesNotMatch(sitemap.body, /\/blog\/personal</);
  assert.doesNotMatch(sitemap.body, /<invalid>/);
});

test("Sanity reads published content server-side with JSON-encoded query parameters", async (t) => {
  const envName = "SANITY_PROJECT_ID";
  const previous = process.env[envName];
  process.env[envName] = "testproject";
  t.after(() => {
    if (previous === undefined) delete process.env[envName];
    else process.env[envName] = previous;
  });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.hostname, "testproject.api.sanity.io");
    assert.equal(url.searchParams.get("perspective"), "published");
    assert.equal(url.searchParams.get("$slug"), '"react-notes"');
    assert.equal(options.headers, undefined);
    return Response.json({ result: post });
  });
  assert.deepEqual(await querySanity("test", { slug: "react-notes" }), post);
});
