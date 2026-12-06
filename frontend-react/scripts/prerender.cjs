const fs = require("node:fs/promises");
const path = require("node:path");
const esbuild = require("esbuild");

process.env.NODE_ENV = "production";
require("react-scripts/config/env");
const { appBuild, publicUrlOrPath } = require("react-scripts/config/paths");

async function prerender() {
  const bundle = path.resolve("node_modules/.cache/portfolio/render-home.cjs");
  await esbuild.build({
    entryPoints: ["server/render-home.jsx"],
    outfile: bundle,
    bundle: true,
    packages: "external",
    platform: "node",
    format: "cjs",
    jsx: "automatic",
    loader: { ".js": "jsx", ".css": "empty", ".scss": "empty" },
    define: { "process.env.PUBLIC_URL": JSON.stringify(publicUrlOrPath.slice(0, -1)) },
    logLevel: "error",
  });

  const { renderHome } = require(bundle);
  const { markup, portfolio, renderedAt } = await renderHome();
  const snapshot = JSON.stringify({ portfolio, renderedAt }).replace(/</g, "\\u003c");
  const index = path.join(appBuild, "index.html");
  const template = await fs.readFile(index, "utf8");
  const root = '<div id="root"></div>';
  if (!template.includes(root)) {
    throw new Error("The homepage build is missing the React root.");
  }

  const html = template
    .replace(/<noscript id="homepage-fallback">[\s\S]*?<\/noscript>/, "")
    .replace(root, () => `<div id="root">${markup}</div><script id="portfolio-data" type="application/json">${snapshot}</script>`);
  await fs.writeFile(index, html);
  console.log(`Pre-rendered the homepage (${portfolio.works?.length ?? 0} Sanity projects).`);
}

prerender().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
