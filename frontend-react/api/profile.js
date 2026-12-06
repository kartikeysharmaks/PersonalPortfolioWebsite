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
        resolution: "Send a GET request to this endpoint as documented in https://kartikeysharmaks.in/openapi.json.",
      },
    });
  }

  try {
    const filePath = path.join(process.cwd(), "public", "api", "profile.json");
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
      return res.status(200).json(data);
    }
  } catch (_) {}

  // Fallback inline data
  return res.status(200).json({
    name: "Kartikey Sharma",
    handle: "@kartikeysharmaks",
    title: "Software Engineer & Travel Content Creator",
    website: "https://kartikeysharmaks.in/",
    email: "kartikeysharma1616@gmail.com",
    location: "Haridwar, Uttarakhand, India",
    education: {
      degree: "B.Tech in Computer Science and Engineering",
      institution: "College of Engineering Roorkee",
      affiliated_university: "Uttarakhand Technical University, Dehradun",
    },
    skills: {
      languages: ["JavaScript", "TypeScript", "Python", "HTML5", "CSS3/SCSS", "SQL"],
      frontend: ["React.js", "Next.js", "React Native", "Tailwind CSS"],
      backend: ["Node.js", "Express", "REST APIs", "Sanity CMS", "MongoDB"],
    },
  });
}
