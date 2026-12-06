const imageUrlBuilder = require("@sanity/image-url");
const { projectId, dataset } = require("./sanity.cjs");
const categories = require("./blog-categories.json");

const origin = "https://kartikeysharmaks.in";
const name = "Kartikey Sharma";
const fonts = "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&amp;family=Space+Mono:wght@400;700&amp;family=Syne:wght@700;800&amp;display=swap";
const intro = "Notes on building software, learning in public, and finding stories on the road.";
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };
const e = (text) => String(text ?? "").replace(/[&<>"']/g, (character) => entities[character]);

function imageURL(source, width) {
  if (!source?.asset?._ref || !projectId()) return "";
  try {
    return imageUrlBuilder({ projectId: projectId(), dataset })
      .image(source).width(width).fit("max").quality(78).auto("format").url();
  } catch {
    return "";
  }
}

function imageTag(source, className, sizes, priority = false) {
  const url = imageURL(source, 800);
  if (!url) return "";
  const srcset = [400, 800, 1200].map((width) => `${imageURL(source, width)} ${width}w`).join(", ");
  const size = source.asset._ref.match(/-(\d+)x(\d+)-[^-]+$/);
  const dimensions = size ? ` width="${size[1]}" height="${size[2]}"` : "";
  const loading = priority ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img class="${className}" src="${e(url)}" srcset="${e(srcset)}" sizes="${sizes}" alt="${e(source.alt)}"${dimensions} ${loading} decoding="async">`;
}

function dateLabel(post) {
  const date = post.publishedAt && new Date(post.publishedAt);
  if (!date || Number.isNaN(date.getTime())) return post.year ? e(post.year) : "";
  const label = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(date);
  return `<time datetime="${date.toISOString()}">${label}</time>`;
}

function topicLinks(selected) {
  return `<nav class="blog-topics" aria-label="Blog categories">
    ${[["", "All posts"], ...Object.entries(categories).map(([slug, topic]) => [slug, topic.title])]
      .map(([slug, label]) => `<a href="/blog${slug ? `/${slug}` : ""}"${slug === selected ? ' aria-current="page"' : ""}>${e(label)}</a>`)
      .join("")}
  </nav>`;
}

function page({ title, description, route, body, article, noindex }) {
  const canonical = origin + route;
  const cover = imageURL(article?.cover, 1200);
  const schema = article && JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description,
    url: canonical,
    mainEntityOfPage: canonical,
    author: { "@type": "Person", name, url: origin + "/about" },
    ...(cover && { image: cover }),
    ...(article.publishedAt && { datePublished: article.publishedAt }),
    ...(article.updatedAt && { dateModified: article.updatedAt }),
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(title)} | ${name}</title>
  <meta name="description" content="${e(description)}">
  ${noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${e(canonical)}">`}
  <meta property="og:type" content="${article ? "article" : "website"}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:url" content="${e(canonical)}">
  <meta property="og:image" content="${e(cover || origin + "/og-image.png")}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/ks.jfif" type="image/jpeg">
  ${schema ? `<script type="application/ld+json">${schema}</script>` : ""}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="/agent-pages.css">
  <link rel="stylesheet" href="/blog-pages.css">
  <link rel="stylesheet" href="${fonts}">
</head>
<body class="blog-page">
  <a class="blog-skip" href="#blog-content">Skip to content</a>
  <header class="site-header"><a class="brand" href="/">Kartikey <span>Sharma</span></a><nav aria-label="Portfolio"><a href="/blog">Blog</a><a href="/about">About</a><a href="/contact">Contact</a></nav></header>
  <main id="blog-content" tabindex="-1">${body}</main>
  <footer>${name} · @kartikeysharmaks</footer>
</body>
</html>`;
}

function renderIndex(posts, category = "") {
  const topic = categories[category];
  const title = topic ? topic.title : "Notes from the workbench";
  const description = topic ? topic.description : intro;

  const cards = posts.map((post) => {
    const topic = categories[post.category];
    return `<article class="blog-card">
      ${imageTag(post.cover, "blog-card-image", "(max-width: 640px) 90vw, 440px")}
      <div class="blog-card-content">
        <div class="blog-meta"><a class="blog-label blog-label--${post.category}" href="/blog/${post.category}">${topic.title}</a> ${dateLabel(post)}</div>
        <h2><a href="/blog/${post.slug}">${e(post.title)}</a></h2>
        <p>${e(post.excerpt)}</p>
      </div>
    </article>`;
  }).join("");

  return page({
    title: topic ? `${title} blog` : "Blog",
    description,
    route: topic ? `/blog/${category}` : "/blog",
    noindex: topic && posts.length === 0,
    body: `<header class="blog-lead"><h1>${title}${topic ? "" : "."}</h1><p>${e(description)}</p></header>
      ${topicLinks(category)}
      ${cards ? `<div class="blog-grid">${cards}</div>` : '<p class="blog-empty">No posts in this category yet.</p>'}`,
  });
}

async function renderPost(post) {
  const { toHTML } = await import("@portabletext/to-html");
  const topic = categories[post.category];
  const contents = toHTML(post.body || [], {
    components: {
      types: {
        image: ({ value }) => {
          const visual = imageTag(value, "blog-inline-image", "(max-width: 760px) 90vw, 720px");
          return visual ? `<figure>${visual}${value.caption ? `<figcaption>${e(value.caption)}</figcaption>` : ""}</figure>` : "";
        },
        blogCode: ({ value }) => `<figure class="blog-code">${value.language ? `<figcaption>${e(value.language)}</figcaption>` : ""}<pre><code>${e(value.code)}</code></pre></figure>`,
      },
    },
  });

  return page({
    title: post.title,
    description: post.excerpt,
    route: `/blog/${post.slug}`,
    article: post,
    body: `<article class="blog-article">
      <header><div class="blog-meta"><a class="blog-label blog-label--${post.category}" href="/blog/${post.category}">${topic.title}</a> ${dateLabel(post)}</div>
      <h1>${e(post.title)}</h1><p class="blog-intro">${e(post.excerpt)}</p></header>
      ${imageTag(post.cover, "blog-cover", "(max-width: 960px) 90vw, 900px", true)}
      <div class="blog-prose">${contents}</div>
      <p class="blog-return"><a href="/blog">All posts</a></p>
    </article>`,
  });
}

function renderMessage(title, description, route) {
  return page({
    title, description, route, noindex: true,
    body: `<h1>${e(title)}</h1><p>${e(description)}</p><p><a href="/blog">Back to the blog</a></p>`,
  });
}

module.exports = { origin, renderIndex, renderPost, renderMessage };
