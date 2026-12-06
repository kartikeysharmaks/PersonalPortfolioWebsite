const { querySanity } = require("./sanity.cjs");

const PORTFOLIO_QUERY = `{
  "abouts": *[_type == "abouts"] { title, description, imgUrl },
  "works": *[_type == "works"] | order(_createdAt desc) {
    _id, title, description, projectLink, codeLink, imgUrl, tags
  },
  "experiences": *[_type == "experiences"] { year, works[] { name, company, desc } },
  "educations": *[_type == "educations"] | order(coalesce(sortOrder, 999) asc, _createdAt asc) {
    _id, degree, institution, period, description, tag
  },
  "skills": *[_type == "skills"] { name, icon },
  "testimonials": *[_type == "testimonials"] { name, company, imgurl, feedback },
  "brands": *[_type == "brands"] { _id, name, imgUrl }
}`;

const getPortfolio = () => querySanity(PORTFOLIO_QUERY, {}, { cdn: true });

async function portfolioContent(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.statusCode = 405;
    return res.end();
  }

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  try {
    const portfolio = await getPortfolio();
    res.setHeader("Cache-Control", "public, max-age=30, s-maxage=60");
    return res.end(JSON.stringify(portfolio));
  } catch (error) {
    console.error("Could not load public portfolio content:", error.message);
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: "Portfolio content is temporarily unavailable." }));
  }
}

module.exports = { getPortfolio, portfolioContent };
