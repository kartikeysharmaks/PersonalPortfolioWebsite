export default function handler(req, res) {
  const accept = req.headers["accept"] || "";
  const url = req.url || "";

  res.setHeader("Vary", "Accept, Accept-Encoding");

  // Return structured JSON error for API requests
  if (url.startsWith("/api") || accept.includes("application/json")) {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.status(404).json({
      error: {
        code: "not_found",
        message: "The requested API endpoint was not found on this server.",
        status: 404,
        resolution: "Consult the OpenAPI specification at https://kartikeysharmaks.in/openapi.json or visit https://kartikeysharmaks.in/developers for valid endpoints.",
      },
    });
  }

  // Return Markdown 404 for agent probes
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  return res.status(404).send(`# 404 Not Found

The requested resource does not exist on https://kartikeysharmaks.in.

Please refer to the following available resources:
- LLM Index: https://kartikeysharmaks.in/llms.txt
- OpenAPI Spec: https://kartikeysharmaks.in/openapi.json
- Agent Instructions: https://kartikeysharmaks.in/agent-instructions.txt
- Developer Portal: https://kartikeysharmaks.in/developers
- Sitemap: https://kartikeysharmaks.in/sitemap.xml
- About: https://kartikeysharmaks.in/about
- Contact: https://kartikeysharmaks.in/contact
`);
}
