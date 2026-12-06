import imageUrlBuilder from "@sanity/image-url";

const projectId = process.env.REACT_APP_SANITY_PROJECT_ID;
const dataset = "production";
const CACHE_KEY = "portfolio_data_v6";

const builder = imageUrlBuilder({ projectId, dataset });

export const urlFor = (source) => builder.image(source);

export const urlForImage = (
  source,
  { width = 800, quality = 80 } = {}
) => {
  if (!source) return "";
  return builder
    .image(source)
    .width(width)
    .quality(quality)
    .fit("max")
    .auto("format")
    .url();
};

async function fetchPortfolioContent() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch("/api/portfolio-content", { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Portfolio content returned HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

/** Returns cached portfolio data (including stale) for instant first paint. */
export function readPortfolioCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { data } = JSON.parse(raw);
    return data ?? null;
  } catch {
    return null;
  }
}

function writePortfolioCache(data) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch {
    /* quota exceeded or private mode */
  }
}

let pendingPortfolio;

export function fetchPortfolioData() {
  if (!pendingPortfolio) {
    pendingPortfolio = fetchPortfolioContent()
      .then((data) => {
        writePortfolioCache(data);
        return data;
      })
      .finally(() => {
        pendingPortfolio = undefined;
      });
  }
  return pendingPortfolio;
}
