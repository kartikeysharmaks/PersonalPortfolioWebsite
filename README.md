# Personal Portfolio & Agent-Ready Web Platform

> Official repository of [Kartikey Sharma (@kartikeysharmaks)](https://kartikeysharmaks.in) — Software Engineer (Full Stack Developer) & Travel Content Creator.

Built with React 18, Node.js, and Sanity CMS. Optimized for accessibility, performance, and complete AI Agent Readiness ([Ora audit compliance](https://kartikeysharmaks.in/developers)).

## Live Website
**[https://kartikeysharmaks.in](https://kartikeysharmaks.in)**

---

## Agent & Developer Endpoints

- **Canonical URL**: `https://kartikeysharmaks.in/`
- **Markdown Content Negotiation**: `curl -s -H "Accept: text/markdown" https://kartikeysharmaks.in/` (acceptmarkdown.com compliant)
- **LLM Summary**: `https://kartikeysharmaks.in/llms.txt`
- **Agent Instructions**: `https://kartikeysharmaks.in/agent-instructions.txt`
- **Developer Portal & Sandbox**: `https://kartikeysharmaks.in/developers`
- **Machine-Readable Profile**: `https://kartikeysharmaks.in/api/profile.json`
- **XML Sitemap**: `https://kartikeysharmaks.in/sitemap.xml`

---

## Official CLI Tool

Run instantly via `npx` (no installation required):

```bash
npx kartikeysharmaks
```

### CLI Flags:
```bash
npx kartikeysharmaks --json       # Output machine-readable JSON
npx kartikeysharmaks --markdown   # Output clean markdown
npx kartikeysharmaks --skills     # List technical skills
npx kartikeysharmaks --projects   # List software projects
npx kartikeysharmaks --contact    # Display verified contact channels
npx kartikeysharmaks --travel     # Display travel creator media & regions
```

To install globally:
```bash
npm install -g kartikeysharmaks
```

---

## Project Structure

```text
Personalportfolio/
├── frontend-react/         # React SPA frontend & static SSG public pages
│   ├── public/             # Trust pages (about, contact, privacy), 404.html, llms.txt, API
│   ├── src/                # React 18 components, context, and Sanity client
│   ├── tests/              # Agent readiness validation test suite
│   └── vercel.json         # Routing, cleanUrls, Vary headers, and markdown negotiation
├── backend-sanity/         # Sanity CMS Studio schema and configuration
└── packages/
    └── cli/                # Official 'kartikeysharmaks' CLI package
```

---

## Testing & Verification

Run the comprehensive agent-readiness audit suite:

```bash
cd frontend-react
npm run test:agent
```

Build the production bundle:

```bash
npm run build
```
