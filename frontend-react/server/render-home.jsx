import { renderToString } from "react-dom/server";
import App from "../src/App";
import { PortfolioProvider } from "../src/context/PortfolioContext";
import { getPortfolio } from "./portfolio.cjs";

export async function renderHome() {
  let portfolio = {};
  let renderedAt = null;
  try {
    const result = await getPortfolio();
    if (result) {
      portfolio = result;
      renderedAt = Date.now();
    }
  } catch {
    console.warn("Sanity was unavailable during the build. Rendering the homepage with its built-in content.");
  }

  const markup = renderToString(
    <PortfolioProvider initialPortfolio={portfolio}>
      <App />
    </PortfolioProvider>
  );
  return { markup, portfolio, renderedAt };
}
