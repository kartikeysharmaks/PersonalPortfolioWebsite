const fs = require("node:fs");
const path = require("node:path");
const mountContentRoutes = require("../server/routes.cjs");

const publicDir = path.join(__dirname, "..", "public");
const pages = [
  "/about",
  "/contact",
  "/privacy",
];

module.exports = function setupProxy(app) {
  mountContentRoutes(app);
  app.get(/^\/static\/media\/[^/]+\.avif$/, (_req, res, next) => {
    res.type("image/avif");
    next();
  });
  app.get(pages, (req, res) => {
    const page = req.path.replace(/\/$/, "");
    res.sendFile(path.join(publicDir, page, "index.html"));
  });
  app.get(/^(?!\/$|\/index\.html$|\/static\/).+$/, (req, res, next) => {
    const file = path.resolve(publicDir, `.${req.path}`);
    if (file.startsWith(publicDir + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      return next();
    }
    res.status(404).sendFile(path.join(publicDir, "404.html"));
  });
};
