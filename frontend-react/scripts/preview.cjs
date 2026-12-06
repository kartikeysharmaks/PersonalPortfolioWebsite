const { createRequire } = require("node:module");
const path = require("node:path");

process.env.NODE_ENV = "production";
const fromCRA = createRequire(require.resolve("react-scripts/package.json"));
fromCRA("./config/env");
const express = fromCRA("express");
const compression = fromCRA("compression");
const mountContentRoutes = require("../server/routes.cjs");
const { headers } = require("../vercel.json");
const { appBuild } = fromCRA("./config/paths");

const app = express();
app.use(compression());
mountContentRoutes(app);
app.get(["/about", "/contact", "/privacy"], (req, res) => {
  res.sendFile(path.join(appBuild, req.path, "index.html"));
});
app.use(express.static(appBuild, {
  setHeaders(res, file) {
    const route = "/" + path.relative(appBuild, file).split(path.sep).join("/");
    for (const rule of headers) {
      if (new RegExp(`^${rule.source}$`).test(route)) {
        for (const { key, value } of rule.headers) res.setHeader(key, value);
      }
    }
  },
}));
app.use((_req, res) => res.status(404).sendFile(path.join(appBuild, "404.html")));

const port = Number(process.env.PORT) || 4173;
app.listen(port, "localhost", () => console.log(`Production preview at http://localhost:${port}`));
