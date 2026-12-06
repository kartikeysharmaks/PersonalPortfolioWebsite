const contact = require("./contact.cjs");
const { blog } = require("./blog.cjs");
const { portfolioContent } = require("./portfolio.cjs");

function mountContentRoutes(app) {
  app.post("/api/contact", contact);
  app.get("/api/portfolio-content", portfolioContent);
  app.get(["/blog/index.html", "/blog/:slug/index.html"], (req, res) => {
    const url = new URL(req.url, "http://localhost");
    res.redirect(308, url.pathname.slice(0, -"/index.html".length) + url.search);
  });
  app.get(["/blog", "/blog/:slug", "/sitemap.xml"], blog);
}

module.exports = mountContentRoutes;
