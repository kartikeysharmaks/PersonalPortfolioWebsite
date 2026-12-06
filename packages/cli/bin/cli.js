#!/usr/bin/env node

/**
 * Official CLI tool for Kartikey Sharma (@kartikeysharmaks)
 * Software Engineer & Travel Content Creator
 * https://kartikeysharmaks.in/
 */

const fs = require("node:fs");
const path = require("node:path");

const profilePath = path.join(__dirname, "..", "data", "profile.json");
const profile = JSON.parse(fs.readFileSync(profilePath, "utf8"));
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));

const args = process.argv.slice(2);

if (args.includes("--version") || args.includes("-v")) {
  console.log(`kartikeysharmaks v${pkg.version}`);
  process.exit(0);
}

if (args.includes("--help") || args.includes("-h")) {
  console.log(`
Usage:
  npx kartikeysharmaks [flags]

Flags:
  --json          Output structured JSON profile data
  --markdown      Output clean markdown representation
  --skills        Print categorized technical skills
  --contact       Print verified contact information and profiles
  --travel        Print travel creator focus and destinations
  --resources     Print machine-readable URLs and agent endpoints
  --version, -v   Print CLI version
  --help, -h      Show this help menu
  `);
  process.exit(0);
}

if (args.includes("--json")) {
  console.log(JSON.stringify(profile, null, 2));
  process.exit(0);
}

if (args.includes("--skills")) {
  console.log(`\nTechnical Skills for Kartikey Sharma:`);
  for (const [category, list] of Object.entries(profile.skills)) {
    const title = category.charAt(0).toUpperCase() + category.slice(1);
    console.log(`  * ${title}: ${list.join(", ")}`);
  }
  console.log("");
  process.exit(0);
}

if (args.includes("--contact")) {
  console.log(`\nContact & Identity:`);
  console.log(`  Email:    ${profile.email}`);
  console.log(`  Website:  ${profile.website}`);
  console.log(`  Location: ${profile.location}`);
  console.log(`  GitHub:   ${profile.social.github}`);
  console.log(`  LinkedIn: ${profile.social.linkedin}`);
  console.log(`  Twitter:  ${profile.social.x}\n`);
  process.exit(0);
}

if (args.includes("--travel")) {
  console.log(`\nTravel Content & Media:`);
  console.log(`  Focus:        ${profile.travel.regions.join(", ")}`);
  console.log(`  Destinations: ${profile.travel.destinations.join(", ")}`);
  console.log(`  Topics:       ${profile.travel.topics.join(", ")}\n`);
  process.exit(0);
}

if (args.includes("--resources")) {
  console.log(`\nAgent & Developer Endpoints:`);
  for (const [key, url] of Object.entries(profile.resources)) {
    console.log(`  ${key}: ${url}`);
  }
  console.log("");
  process.exit(0);
}

if (args.includes("--markdown")) {
  console.log(`
# ${profile.name} (${profile.handle})
> ${profile.title} · ${profile.location}

${profile.bio}

- **Education**: ${profile.education.degree}, ${profile.education.institution} (affiliated with ${profile.education.affiliated_university})
- **Website**: ${profile.website}
- **Email**: ${profile.email}
- **LLMs Index**: ${profile.resources.llms}
- **Developer Portal**: ${profile.resources.developer_portal}
  `.trim());
  process.exit(0);
}

// Default interactive terminal card
const card = `
+------------------------------------------------------------------+
|  Kartikey Sharma (@kartikeysharmaks)                             |
|  Software Engineer (Full Stack Developer) & Travel Creator       |
+------------------------------------------------------------------+
|  Location:   Haridwar, Uttarakhand, India                        |
|  Website:    https://kartikeysharmaks.in/                        |
|  Email:      kartikeysharma1616@gmail.com                        |
|  GitHub:     https://github.com/kartikeysharmaks                 |
|  LinkedIn:   https://www.linkedin.com/in/kartikeysharmaks/       |
|  Instagram:  https://www.instagram.com/kartikeysharmaks/        |
+------------------------------------------------------------------+
|  Core Stack: React.js, Next.js, Node.js, TypeScript, Sanity CMS   |
|  Endpoints:  /llms.txt | /agent-instructions.txt | /developers |
+------------------------------------------------------------------+
|  Run 'npx kartikeysharmaks --help' for flags and JSON outputs.   |
+------------------------------------------------------------------+
`;

console.log(card);
