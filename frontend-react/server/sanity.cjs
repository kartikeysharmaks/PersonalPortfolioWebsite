const projectId = () => process.env.SANITY_PROJECT_ID || process.env.REACT_APP_SANITY_PROJECT_ID;
const dataset = "production";

async function querySanity(query, parameters = {}, { cdn = false } = {}) {
  const id = projectId();
  if (!id || !/^[a-z0-9]+$/.test(id)) {
    throw new Error("Sanity project ID is missing or invalid");
  }

  const host = cdn ? "apicdn" : "api";
  const url = new URL(`https://${id}.${host}.sanity.io/v2025-02-19/data/query/${dataset}`);
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", "published");
  for (const [key, value] of Object.entries(parameters)) {
    url.searchParams.set(`$${key}`, JSON.stringify(value));
  }

  const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Sanity returned HTTP ${response.status}`);
  const content = await response.json();
  if (!Object.prototype.hasOwnProperty.call(content, "result")) {
    throw new Error("Sanity did not return a query result");
  }
  return content.result;
}

module.exports = { querySanity, projectId, dataset };
