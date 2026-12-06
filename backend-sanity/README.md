# Sanity Studio — Personal Portfolio

## Run Studio locally (edit Education & all content)

```powershell
cd backend-sanity
npm ci
$env:NODE_OPTIONS='--openssl-legacy-provider'
npx --yes --package @sanity/cli@2.36.2 sanity start --host localhost
```

Studio opens at **http://localhost:3333**

## Add Education entries

1. Start Studio using the command above.
2. In the sidebar, open **Education** (pinned at the top).
3. Click **Create** and fill in:
   - Degree / Program
   - Institution
   - Period (e.g. `2018 — 2022`)
   - Description (optional)
   - Tag (optional, e.g. `FOREVER`)
   - Sort order (lower = appears first)
4. **Publish** each document.

The React site reads from the `production` dataset automatically (CDN). Refresh the portfolio after publishing.

## Publish a blog post

Open **Blog posts** in the Studio sidebar. Give the article a title, generate its slug, select Tech, Travel, Uttarakhand, or Personal, and add a short summary. Write the article using headings, lists, links, images, or code blocks. Include alt text for images. Press **Publish** when the post is ready. Keep its slug stable once published so existing links keep working.

The live site reads published posts from the production dataset. After the updated site and Studio are deployed, adding a post requires no code change or site rebuild. A future publication date keeps the post off the public site until that date.

## Deploy Studio to Sanity hosting (optional)

```powershell
cd backend-sanity
$env:NODE_OPTIONS='--openssl-legacy-provider'
npx --yes --package @sanity/cli@2.36.2 sanity deploy
```

Follow the prompts to link or create a hosted studio URL.

## Note on schemas

The **Education** schema (`schemas/educations.js`) ships with this repo. You do not push schemas separately — starting or deploying the studio loads them. Only **content** (education documents) is created in the Studio UI.
