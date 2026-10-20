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
        resolution: "Consult the OpenAPI specification at https://www.kartikeysharmaks.in/openapi.json or visit https://www.kartikeysharmaks.in/developers/ for valid endpoints.",
      },
    });
  }

  // Return Markdown 404 for agent probes
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  return res.status(404).send(`# 404 Not Found

The requested resource does not exist on https://www.kartikeysharmaks.in.

Please refer to the following available resources:
- LLM Index: https://www.kartikeysharmaks.in/llms.txt
- OpenAPI Spec: https://www.kartikeysharmaks.in/openapi.json
- Agent Instructions: https://www.kartikeysharmaks.in/agent-instructions.txt
- Developer Portal: https://www.kartikeysharmaks.in/developers/
- Sitemap: https://www.kartikeysharmaks.in/sitemap.xml
- About: https://www.kartikeysharmaks.in/about/
- Contact: https://www.kartikeysharmaks.in/contact/
`);
}
