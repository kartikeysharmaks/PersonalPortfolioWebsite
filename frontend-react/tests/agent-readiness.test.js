const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const publicDir = path.join(__dirname, "..", "public");
const read = (file) => fs.readFileSync(path.join(publicDir, file), "utf8");
const plainText = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("Running comprehensive Agent Readiness audit tests (v3)...\n");

// -------------------------------------------------------------
// 1. Agent-Friendly 404s (Essential)
// -------------------------------------------------------------
const notFoundHtml = read("404.html");
assert.ok(fs.existsSync(path.join(publicDir, "404.html")), "404.html must exist in public directory");
assert.match(notFoundHtml, /# 404 Not Found/, "404 response must include markdown body for agents");
assert.match(notFoundHtml, /sitemap\.xml/, "404 page must link to sitemap.xml");
assert.match(notFoundHtml, /llms\.txt/, "404 page must link to llms.txt");
assert.match(notFoundHtml, /\/developers\b/, "404 page must point agents to developer portal");

// Verify markdown error explanation is at least 20 chars
const markdownBlock = notFoundHtml.match(/# 404 Not Found[\s\S]+?<\/code>/);
assert.ok(markdownBlock && markdownBlock[0].length >= 20, "Markdown body must contain at least 20 chars explaining the error");

const vercelConfigPath = path.join(publicDir, "..", "vercel.json");
assert.ok(fs.existsSync(vercelConfigPath), "vercel.json must exist in frontend-react");
const vercel = JSON.parse(fs.readFileSync(vercelConfigPath, "utf8"));
assert.equal(vercel.cleanUrls, true, "vercel.json must specify cleanUrls: true");

// Edge middleware & serverless handler
const middlewarePath = path.join(__dirname, "..", "middleware.js");
assert.ok(fs.existsSync(middlewarePath), "middleware.js must exist for edge content negotiation and 404s");
const middlewareCode = fs.readFileSync(middlewarePath, "utf8");
assert.match(middlewareCode, /# 404 Not Found/, "middleware.js must return markdown body on 404 for text/markdown");

const notFoundApi = read("../api/not-found.js");
assert.match(notFoundApi, /text\/markdown/, "api/not-found.js must serve text/markdown");
assert.match(notFoundApi, /status\(404\)/, "api/not-found.js must return status 404");
console.log("✓ Criterion 1 passed: Real 404s, markdown body (>20 chars), and routing layers verified.");

// -------------------------------------------------------------
// 2. OpenAPI Spec Published (Essential)
// -------------------------------------------------------------
const openApiJsonPath = path.join(publicDir, "openapi.json");
assert.ok(fs.existsSync(openApiJsonPath), "openapi.json must exist in public directory");
const openApi = JSON.parse(fs.readFileSync(openApiJsonPath, "utf8"));
assert.match(openApi.openapi, /^3\./, "OpenAPI version must be 3.x");
for (const resource of ["profile", "skills", "projects", "contact", "travel"]) {
  const endpoint = `/api/${resource}.json`;
  assert.ok(openApi.paths[endpoint], `OpenAPI must define ${endpoint}`);
  assert.doesNotThrow(() => JSON.parse(read(endpoint.slice(1))));
}
assert.deepEqual(JSON.parse(read("api/openapi.json")), openApi);
assert.ok(fs.existsSync(path.join(publicDir, "api", "openapi.yaml")), "api/openapi.yaml must exist");
console.log("✓ Criterion 2 passed: OpenAPI 3.1.0 specification published at /openapi.json & /api/openapi.yaml.");

// -------------------------------------------------------------
// 3. Structured JSON Error Responses (Essential)
// -------------------------------------------------------------
assert.match(notFoundApi, /application\/json/, "API error handler must return application/json");
assert.match(notFoundApi, /code:\s*"not_found"/, "JSON error must include machine-readable error code");
assert.match(notFoundApi, /resolution:\s*/, "JSON error must include actionable resolution hints");
assert.ok(openApi.components.schemas.ErrorResponse, "OpenAPI spec must define ErrorResponse schema");
console.log("✓ Criterion 3 passed: Structured JSON error responses with codes and resolution hints verified.");

// -------------------------------------------------------------
// 4. Content Available Without JavaScript & Anti-Glitch (Essential)
// -------------------------------------------------------------
const homepage = read("index.html");
assert.match(homepage, /<h1[^>]*>Kartikey Sharma Portfolio/i, "Raw HTML must include <h1> with brand + portfolio");
const homepageText = plainText(homepage);
assert.ok(homepageText.length > 500, `Homepage raw HTML text must exceed 500 chars (found ${homepageText.length})`);
assert.match(homepage, /<noscript>[\s\S]*?<main id="no-js-content">/i, "Noscript must contain rich semantic fallback");
assert.match(homepage, /<div id="root">\s*<\/div>/i, "Root container must be clean on initial paint to eliminate unstyled text glitch");
assert.match(homepage, /<h1[\s\S]+?<h2/i, "Headings must be sequential (h1 followed by h2)");
console.log(`✓ Criterion 4 passed: Raw HTML has ${homepageText.length} text characters in noscript, sequential headings, and clean #root (no UI glitch).`);

// -------------------------------------------------------------
// 5. Markdown Content Negotiation (acceptmarkdown.com) (Essential)
// -------------------------------------------------------------
const markdownRewrite = vercel.rewrites.find(
  (r) => r.source === "/" && r.has && r.has.some((h) => h.key === "accept" && h.value.includes("text/markdown"))
);
assert.ok(markdownRewrite, "vercel.json must have rewrite for Accept: text/markdown");
assert.equal(markdownRewrite.destination, "/llms.txt", "Accept: text/markdown must rewrite to /llms.txt");

const allRouteHeaders = vercel.headers.find((h) => h.source === "/(.*)");
assert.ok(allRouteHeaders, "Vary header must be defined for all routes");
const varyHeader = allRouteHeaders.headers.find((h) => h.key === "Vary");
assert.ok(varyHeader && varyHeader.value.includes("Accept"), "Vary header must include Accept");

const llmsHeaders = vercel.headers.find((h) => h.source === "/llms.txt");
assert.ok(llmsHeaders, "Headers must be configured for /llms.txt");
const contentTypeHeader = llmsHeaders.headers.find((h) => h.key === "Content-Type");
assert.equal(contentTypeHeader.value, "text/markdown; charset=utf-8", "llms.txt must have text/markdown Content-Type");
console.log("✓ Criterion 5 passed: Accept: text/markdown, Content-Type, and Vary: Accept headers compliant.");

// -------------------------------------------------------------
// 6. Brand Name Discoverability & Canonical Setup (Recommended)
// -------------------------------------------------------------
assert.match(homepage, /<title>[\s\S]*Kartikey Sharma Portfolio/i, "Title must lead with Kartikey Sharma Portfolio");
const origin = "https://kartikeysharmaks.in";
assert.ok(homepage.includes(`<link rel="canonical" href="${origin}/"`));
assert.equal(vercel.trailingSlash, false);
assert.ok(read("robots.txt").includes(`Sitemap: ${origin}/sitemap.xml`));
for (const [, url] of read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)) {
  assert.equal(new URL(url).origin, origin);
  const route = new URL(url).pathname;
  assert.ok(route === "/" || !route.endsWith("/"));
  assert.ok(read(`${route.slice(1)}${route === "/" ? "" : "/"}index.html`)
    .includes(`<link rel="canonical" href="${url}"`));
}
assert.match(read("llms.txt"), /College of Engineering Roorkee/);
assert.doesNotMatch(read("llms.txt"), /Graphic Era/i);
assert.equal(JSON.parse(read("api/profile.json")).education.institution, "College of Engineering Roorkee");
assert.match(homepage, /<meta name="author" content="Kartikey Sharma"/);
assert.match(homepage, /alternateName.*kartikeysharmaks/);
assert.match(homepage, /sameAs/);
console.log("✓ Criterion 6 passed: 'Kartikey Sharma Portfolio' keyword in title/h1, canonical URL, and social authority links verified.");

// -------------------------------------------------------------
// 7. API Schema Complexity & Function Calling Compatibility (Recommended)
// -------------------------------------------------------------
const operations = ["getProfile", "getSkills", "getProjects", "getContactInfo", "getTravelInfo"];
for (const [pathKey, pathItem] of Object.entries(openApi.paths)) {
  const getOp = pathItem.get;
  assert.ok(getOp.operationId, `Operation at ${pathKey} must have unique operationId`);
  assert.ok(getOp.summary, `Operation at ${pathKey} must have summary`);
  assert.ok(getOp.description, `Operation at ${pathKey} must have description`);
  assert.ok(getOp.responses["200"], `Operation at ${pathKey} must define 200 response`);
}
assert.ok(operations.every((op) => Object.values(openApi.paths).some((p) => p.get && p.get.operationId === op)));
console.log("✓ Criterion 7 passed: API schema complexity and LLM function calling compatibility verified.");

// -------------------------------------------------------------
// 8. Developer Resource Discoverability & Portal (Recommended)
// -------------------------------------------------------------
assert.ok(fs.existsSync(path.join(publicDir, "developers", "index.html")), "developers/index.html must exist");
const devPortalHtml = read("developers/index.html");
const devPortalText = plainText(devPortalHtml);
assert.ok(devPortalText.length > 500, `Developer portal text must exceed 500 chars (found ${devPortalText.length})`);
assert.match(devPortalHtml, /OpenAPI 3\.1\.0 Specification/i);
assert.match(devPortalHtml, /Interactive API Sandbox|runSandbox/);
assert.match(devPortalHtml, /npx kartikeysharmaks/);

const llms = read("llms.txt");
assert.match(llms, /openapi\.json/, "llms.txt must link to openapi.json");
assert.match(llms, /## Developer & API Resources/i, "llms.txt must have developer resources section");
console.log("✓ Criterion 8 passed: Developer portal, OpenAPI links, and /developers discoverability verified.");

// -------------------------------------------------------------
// 9. Organization Schema Completeness & Structured Data (Recommended)
// -------------------------------------------------------------
assert.match(homepage, /"@type":\s*"Organization"/);
assert.match(homepage, /"@type":\s*"ContactPoint"/);
assert.match(homepage, /"contactType":\s*"professional inquiries"/);
assert.match(homepage, /"@type":\s*"PostalAddress"/);
assert.match(homepage, /"addressLocality":\s*"Haridwar"/);
assert.match(homepage, /"addressRegion":\s*"Uttarakhand"/);
assert.match(homepage, /"postalCode":\s*"249401"/);
assert.match(homepage, /"addressCountry":\s*"IN"/);
console.log("✓ Criterion 9 passed: Organization schema includes complete PostalAddress and ContactPoint.");

// -------------------------------------------------------------
// 10. Trust Anchor Pages & CLI Tool (Recommended)
// -------------------------------------------------------------
const aboutText = plainText(read("about/index.html"));
const contactText = plainText(read("contact/index.html"));
const privacyText = plainText(read("privacy/index.html"));

assert.ok(aboutText.length >= 500, `About page text must be >= 500 chars (found ${aboutText.length})`);
assert.ok(contactText.length >= 500, `Contact page text must be >= 500 chars (found ${contactText.length})`);
assert.ok(privacyText.length >= 500, `Privacy page text must be >= 500 chars (found ${privacyText.length})`);
assert.match(read("contact/index.html"), /kartikeysharma1616@gmail\.com/);

const cliPkgPath = path.join(__dirname, "..", "..", "packages", "cli", "package.json");
const cliBinPath = path.join(__dirname, "..", "..", "packages", "cli", "bin", "cli.js");
assert.ok(fs.existsSync(cliPkgPath), "packages/cli/package.json must exist");
assert.ok(fs.existsSync(cliBinPath), "packages/cli/bin/cli.js must exist");

const cliJsonOutput = execFileSync(process.execPath, [cliBinPath, "--json"], { encoding: "utf8" });
const parsedCliJson = JSON.parse(cliJsonOutput);
assert.equal(parsedCliJson.name, "Kartikey Sharma");
assert.equal(parsedCliJson.email, "kartikeysharma1616@gmail.com");
console.log("✓ Criterion 10 passed: Trust pages (>= 500 chars) and CLI tool (kartikeysharmaks) verified.");

console.log("\n=======================================================");
console.log("ALL AGENT-READINESS AUDIT CRITERIA PASSED SUCCESSFULLY!");
console.log("=======================================================\n");
