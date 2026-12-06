const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { renderSitemap } = require("../server/blog.cjs");

const publicDir = path.join(__dirname, "..", "public");
const read = (file) => fs.readFileSync(path.join(publicDir, file), "utf8");
const origin = "https://kartikeysharmaks.in";
const pages = [
  "/",
  "/about",
  "/contact",
  "/privacy",
];
const blogPages = [
  "/blog", "/blog/tech", "/blog/travel",
  "/blog/building-accessible-react-interfaces", "/blog/travel-notes-from-uttarakhand",
];

const sitemap = [...renderSitemap([]).matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => url);
assert.deepEqual(sitemap.sort(), [...pages, ...blogPages].map((route) => origin + route).sort());
assert.ok(read("robots.txt").includes(`Sitemap: ${origin}/sitemap.xml`));

for (const route of pages) {
  const file = route === "/" ? "index.html" : `${route.slice(1)}/index.html`;
  const html = read(file);
  const canonical = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert.deepEqual(canonical.map(([, url]) => url), [origin + route]);
  assert.doesNotMatch(html, /\/(developers|openapi\.json|agent-instructions\.txt|api\/)/);
}

const summary = read("llms.txt");
assert.match(summary, /College of Engineering Roorkee/);
assert.match(summary, /Uttarakhand Technical University, Dehradun/);
assert.doesNotMatch(summary, /Graphic Era|OpenAPI|agent-instructions|\/developers|\/api\//i);
assert.doesNotMatch(read("404.html"), /agent-instructions|\/developers|\/api\//);
assert.match(read("index.html"), /family=Outfit[^"]+family=Space\+Mono[^"]+family=Syne[^"]+display=swap/);
const metadata = JSON.parse(read("index.html").match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const person = metadata["@graph"].find((item) => item["@type"] === "Person");
assert.deepEqual(person.jobTitle, ["Software Engineer", "Travel Content Creator"]);
assert.ok(person.sameAs.includes("https://www.instagram.com/kartikeysharmaks/"));
const hero = fs.readFileSync(path.join(publicDir, "..", "src", "container", "Header", "Header.jsx"), "utf8");
const portraitFiles = [...hero.matchAll(/\/(static\/media\/portrait-[^\s\x60]+\.avif)/g)]
  .map(([, file]) => file);
assert.equal(portraitFiles.length, 2);
for (const file of portraitFiles) assert.ok(fs.statSync(path.join(publicDir, file)).size > 0);
const vercel = JSON.parse(fs.readFileSync(path.join(publicDir, "..", "vercel.json"), "utf8"));
assert.ok(vercel.headers.find(({ source }) => source === "/static/(.*)").headers
  .some(({ key, value }) => key === "Cache-Control" && value.includes("immutable")));
for (const retired of ["developers/index.html", "agent-instructions.txt", "openapi.json", "api/profile.json"]) {
  assert.ok(!fs.existsSync(path.join(publicDir, retired)), retired);
}

console.log("Portfolio pages, fonts, canonicals, and education checks passed.");

if (process.argv.includes("--build")) {
  const html = fs.readFileSync(path.join(__dirname, "..", "build", "index.html"), "utf8");
  const root = html.split('<div id="root">')[1]?.split('<script id="portfolio-data"')[0];
  assert.ok(root?.includes('<main id="main-content">'));
  assert.match(root, /College of Engineering Roorkee/);
  assert.match(root, /Software Engineer.*Travel Content Creator/);
  assert.match(root, /href="https:\/\/www\.instagram\.com\/kartikeysharmaks\//);
  assert.match(root, /aria-label="Portfolio pages"/);
  for (const file of portraitFiles) assert.ok(root.includes(`/${file}`));
  assert.match(root, /fetchpriority="high"/);
  assert.doesNotMatch(html, /rel="preload"[^>]+portrait-/);
  assert.match(html, /<style id="homepage-styles">[^<]+<\/style>/);
  assert.doesNotMatch(html, /<link[^>]+\/static\/css\/main\.[^>]+rel="stylesheet"/);
  assert.doesNotMatch(html, /id="no-js-content"/);
  const snapshot = JSON.parse(html.match(/<script id="portfolio-data" type="application\/json">([^<]+)<\/script>/)[1]);
  if (snapshot.renderedAt && snapshot.portfolio.works?.length) {
    assert.ok(root.includes('class="projects__card') || root.includes(' projects__card'));
  }
  console.log("The production HTML includes the rendered portfolio and a hydration snapshot.");
}
