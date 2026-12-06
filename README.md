# Kartikey Sharma Portfolio

Personal portfolio of Kartikey Sharma, a software engineer and travel content creator. [Visit the portfolio](https://kartikeysharmaks.in/)

- `frontend-react/` contains the React homepage, server-rendered blog, static public pages, and Vercel routing configuration.
- `backend-sanity/` contains Sanity Studio and the content schemas.

## Local development

```sh
cd frontend-react
npm ci
npm start
```

Open [the local site](http://localhost:3000). The site loads Sanity content through its own server, so changing the local port does not require changing Sanity’s CORS list.

The contact form uses a server-side `SANITY_WRITE_TOKEN` in both local and Vercel environments. Keep it out of variables prefixed with `REACT_APP_`.
Existing deployments can use their legacy token during migration. The contact handler reads it server-side, and the React build clears the legacy browser-prefixed variable before bundling.

Run `npm run test:portfolio` and `npm run test:blog` to check the public pages, metadata, and blog behavior. Run `npm run build` to bundle React and render the homepage to `build/index.html`. React hydrates that page and refreshes snapshots older than five minutes.

Run `npm run preview` after the build to open the optimized site and its server routes at [localhost:4173](http://localhost:4173). Use that preview for Lighthouse.

## Publishing blog posts

Open **Blog posts** in Sanity Studio. Add a title, slug, category, summary, and content, then choose **Publish**. The four category pages live under `/blog/tech`, `/blog/travel`, `/blog/uttarakhand`, and `/blog/personal`. Drafts and future-dated posts stay off the public site. Once the site and Studio updates are deployed, publishing updates the listing, article, and sitemap without rebuilding the portfolio. Cached pages can take about a minute to refresh.

The two existing articles remain available at their current URLs. Publish a Studio entry with the same slug to replace its archived version. Once both articles live in Studio, set `BLOG_LEGACY_FALLBACK=false` on Vercel if you want unpublishing to remove the archived versions too.
