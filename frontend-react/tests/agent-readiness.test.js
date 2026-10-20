const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const publicDir = path.join(__dirname, "..", "public");
const read = (file) => fs.readFileSync(path.join(publicDir, file), "utf8");
const plainText = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("Running comprehensive Agent Readiness audit tests...\n");

// -------------------------------------------------------------
// 1. Agent-Friendly 404s (Essential)
// -------------------------------------------------------------
const notFoundHtml = read("404.html");
assert.ok(fs.existsSync(path.join(publicDir, "404.html")), "404.html must exist in public directory");
assert.match(notFoundHtml, /# 404 Not Found/, "404 response must include markdown body for agents");
assert.match(notFoundHtml, /sitemap\.xml/, "404 page must link to sitemap.xml");
assert.match(notFoundHtml, /llms\.txt/, "404 page must link to llms.txt");
assert.match(notFoundHtml, /developers\//, "404 page must point agents to developer portal");
assert.match(notFoundHtml, /agent-instructions\.txt/, "404 page must point to agent instructions");

// Verify markdown error explanation is at least 20 chars
const markdownBlock = notFoundHtml.match(/# 404 Not Found[\s\S]+?<\/code>/);
assert.ok(markdownBlock && markdownBlock[0].length >= 20, "Markdown body must contain at least 20 chars explaining the error");

const vercelConfigPath = path.join(publicDir, "..", "vercel.json");
assert.ok(fs.existsSync(vercelConfigPath), "vercel.json must exist in frontend-react");
const vercel = JSON.parse(fs.readFileSync(vercelConfigPath, "utf8"));
assert.equal(vercel.cleanUrls, true, "vercel.json must specify cleanUrls: true");
assert.ok(
  !vercel.rewrites.some((r) => r.source === "/(.*)" && r.destination === "/index.html"),
  "vercel.json must NOT have a catch-all SPA rewrite to index.html (which causes soft-404s)"
);

// Verify edge middleware and fallback serverless handler for 404s
const middlewarePath = path.join(__dirname, "..", "middleware.js");
assert.ok(fs.existsSync(middlewarePath), "middleware.js must exist for edge content negotiation and 404s");

const notFoundApi = read("../api/not-found.js");
assert.match(notFoundApi, /text\/markdown/, "api/not-found.js must serve text/markdown");
assert.match(notFoundApi, /status\(404\)/, "api/not-found.js must return status 404");
console.log("✓ Criterion 1 passed: Real 404s, markdown body (>20 chars), and routing layers verified.");

// -------------------------------------------------------------
// 2. Content Available Without JavaScript & Anti-Glitch (Essential)
// -------------------------------------------------------------
const homepage = read("index.html");
assert.match(homepage, /<h1[^>]*>Kartikey Sharma Portfolio/i, "Raw HTML must include <h1> with brand + portfolio");
const homepageText = plainText(homepage);
assert.ok(homepageText.length > 500, `Homepage raw HTML text must exceed 500 chars (found ${homepageText.length})`);
assert.match(homepage, /<div id="root">\s*<div id="ssr-content"/i, "Root container must contain pre-rendered semantic HTML");
assert.match(homepage, /<noscript>/i, "Noscript fallback must be present");

// Anti-glitch verification: ensure script in head hides #ssr-content when JS is enabled
assert.match(homepage, /document\.documentElement\.classList\.add\(["']js["']\)/, "Inline script must set js class before render");
assert.match(homepage, /html\.js #ssr-content\s*{\s*display:\s*none;\s*}/, "CSS must hide ssr-content when JS is enabled to prevent glitch");

// Sequential heading levels verification
assert.match(homepage, /<h1[\s\S]+?<h2/i, "Headings must be sequential (h1 followed by h2)");
console.log(`✓ Criterion 2 passed: Raw HTML has ${homepageText.length} text characters, sequential headings, and anti-glitch protection.`);

// -------------------------------------------------------------
// 3. Markdown Content Negotiation (acceptmarkdown.com) (Essential)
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
console.log("✓ Criterion 3 passed: Accept: text/markdown, Content-Type, and Vary: Accept headers compliant.");

// -------------------------------------------------------------
// 4. Brand Name Discoverability & Canonical Setup (Recommended)
// -------------------------------------------------------------
assert.match(homepage, /<title>[\s\S]*Kartikey Sharma Portfolio/i, "Title must lead with Kartikey Sharma Portfolio");
assert.match(homepage, /<link rel="canonical" href="https:\/\/www\.kartikeysharmaks\.in\/"/);
assert.match(homepage, /<meta name="author" content="Kartikey Sharma"/);
assert.match(homepage, /alternateName.*kartikeysharmaks/);
assert.match(homepage, /sameAs/);
console.log("✓ Criterion 4 passed: 'Kartikey Sharma Portfolio' keyword in title/h1, canonical URL, and social authority links verified.");

// -------------------------------------------------------------
// 5. JSON-LD Structured Data (Recommended)
// -------------------------------------------------------------
assert.match(homepage, /<script type="application\/ld\+json">/);
assert.match(homepage, /"@type":\s*"Person"/);
assert.match(homepage, /"@type":\s*"WebSite"/);
assert.match(homepage, /"@type":\s*"ProfilePage"/);
console.log("✓ Criterion 5 passed: JSON-LD Person, WebSite, and ProfilePage present in raw HTML.");

// -------------------------------------------------------------
// 6. Agent Instruction / When-to-Use Guidance (Recommended)
// -------------------------------------------------------------
const llms = read("llms.txt");
assert.match(llms, /## When to use this site/);
assert.match(llms, /## How an agent should call this site/);
assert.match(llms, /Sourcing or evaluating a Full Stack Developer/);

assert.ok(fs.existsSync(path.join(publicDir, "agent-instructions.txt")), "agent-instructions.txt must exist");
const instructions = read("agent-instructions.txt");
assert.match(instructions, /WHEN TO USE THIS SITE/);
assert.match(instructions, /HOW AN AGENT SHOULD CALL THIS ENDPOINT/);
console.log("✓ Criterion 6 passed: llms.txt when-to-use and dedicated agent-instructions.txt verified.");

// -------------------------------------------------------------
// 7. Organization Schema Completeness (Recommended)
// -------------------------------------------------------------
assert.match(homepage, /"@type":\s*"Organization"/);
assert.match(homepage, /"@type":\s*"ContactPoint"/);
assert.match(homepage, /"contactType":\s*"professional inquiries"/);
assert.match(homepage, /"@type":\s*"PostalAddress"/);
assert.match(homepage, /"addressLocality":\s*"Haridwar"/);
assert.match(homepage, /"addressRegion":\s*"Uttarakhand"/);
assert.match(homepage, /"postalCode":\s*"249401"/);
assert.match(homepage, /"addressCountry":\s*"IN"/);
console.log("✓ Criterion 7 passed: Organization schema includes complete PostalAddress and ContactPoint.");

// -------------------------------------------------------------
// 8. Trust Anchor Pages (Recommended)
// -------------------------------------------------------------
const aboutText = plainText(read("about/index.html"));
const contactText = plainText(read("contact/index.html"));
const privacyText = plainText(read("privacy/index.html"));

assert.ok(aboutText.length >= 500, `About page text must be >= 500 chars (found ${aboutText.length})`);
assert.ok(contactText.length >= 500, `Contact page text must be >= 500 chars (found ${contactText.length})`);
assert.ok(privacyText.length >= 500, `Privacy page text must be >= 500 chars (found ${privacyText.length})`);
assert.match(read("contact/index.html"), /kartikeysharma1616@gmail\.com/);
console.log(`✓ Criterion 8 passed: Trust anchor pages verified (About: ${aboutText.length}, Contact: ${contactText.length}, Privacy: ${privacyText.length}).`);

// -------------------------------------------------------------
// 9. Developer Portal & Interactive Sandbox
// -------------------------------------------------------------
assert.ok(fs.existsSync(path.join(publicDir, "developers", "index.html")), "developers/index.html must exist");
const devPortalHtml = read("developers/index.html");
const devPortalText = plainText(devPortalHtml);
assert.ok(devPortalText.length > 500, `Developer portal text must exceed 500 chars (found ${devPortalText.length})`);
assert.match(devPortalHtml, /API Keys &amp; Access Authentication|API Keys/i);
assert.match(devPortalHtml, /Interactive API Sandbox|runSandbox/);
assert.match(devPortalHtml, /npx kartikeysharmaks/);

const profileJsonPath = path.join(publicDir, "api", "profile.json");
assert.ok(fs.existsSync(profileJsonPath), "api/profile.json machine-readable endpoint must exist");
const profileJson = JSON.parse(fs.readFileSync(profileJsonPath, "utf8"));
assert.equal(profileJson.name, "Kartikey Sharma");
assert.ok(Array.isArray(profileJson.skills.frontend));
console.log("✓ Criterion 9 passed: Developer portal, sandbox, and /api/profile.json verified.");

// -------------------------------------------------------------
// 10. CLI Tool Available
// -------------------------------------------------------------
const cliPkgPath = path.join(__dirname, "..", "..", "packages", "cli", "package.json");
const cliBinPath = path.join(__dirname, "..", "..", "packages", "cli", "bin", "cli.js");
assert.ok(fs.existsSync(cliPkgPath), "packages/cli/package.json must exist");
assert.ok(fs.existsSync(cliBinPath), "packages/cli/bin/cli.js must exist");

const cliPkg = JSON.parse(fs.readFileSync(cliPkgPath, "utf8"));
assert.equal(cliPkg.name, "kartikeysharmaks");
assert.ok(cliPkg.bin && cliPkg.bin.kartikeysharmaks);

const cliJsonOutput = execFileSync(process.execPath, [cliBinPath, "--json"], { encoding: "utf8" });
const parsedCliJson = JSON.parse(cliJsonOutput);
assert.equal(parsedCliJson.name, "Kartikey Sharma");
assert.equal(parsedCliJson.email, "kartikeysharma1616@gmail.com");
console.log("✓ Criterion 10 passed: CLI tool (kartikeysharmaks) executed and verified with --json.");

console.log("\n=======================================================");
console.log("ALL AGENT-READINESS AUDIT CRITERIA PASSED SUCCESSFULLY!");
console.log("=======================================================\n");
