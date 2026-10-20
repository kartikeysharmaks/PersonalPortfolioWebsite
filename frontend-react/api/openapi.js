import fs from "node:fs";
import path from "node:path";

export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Vary", "Accept, Accept-Encoding");

  if (req.method !== "GET" && req.method !== "HEAD") {
    return res.status(405).json({
      error: {
        code: "method_not_allowed",
        message: `HTTP method ${req.method} is not supported. Use GET.`,
        status: 405,
        resolution: "Send a GET request to retrieve the OpenAPI specification.",
      },
    });
  }

  try {
    const filePath = path.join(process.cwd(), "public", "openapi.json");
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
      return res.status(200).json(data);
    }
  } catch (_) {}

  return res.status(200).json({
    openapi: "3.1.0",
    info: {
      title: "Kartikey Sharma Portfolio API",
      version: "1.0.0",
    },
  });
}
