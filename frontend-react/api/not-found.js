// Fallback serverless handler for markdown 404s
export default function handler(req, res) {
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Vary", "Accept, Accept-Encoding");
  res.status(404).send(`# 404 Not Found

The requested resource does not exist on https://www.kartikeysharmaks.in.

Please refer to the following available resources:
- LLM Index: https://www.kartikeysharmaks.in/llms.txt
- Agent Instructions: https://www.kartikeysharmaks.in/agent-instructions.txt
- Developer Portal: https://www.kartikeysharmaks.in/developers/
- Sitemap: https://www.kartikeysharmaks.in/sitemap.xml
- About: https://www.kartikeysharmaks.in/about/
- Contact: https://www.kartikeysharmaks.in/contact/
`);
}
