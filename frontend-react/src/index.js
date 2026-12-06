import "./index.css";
import "./styles/global.scss";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { PortfolioProvider } from "./context/PortfolioContext";

const root = document.getElementById("root");
const snapshot = document.getElementById("portfolio-data");
const MAX_SNAPSHOT_AGE = 5 * 60 * 1000;
const { portfolio: initialPortfolio, renderedAt } = snapshot ? JSON.parse(snapshot.textContent) : {};
const app = (
  <React.StrictMode>
    <PortfolioProvider
      initialPortfolio={initialPortfolio}
      refresh={!renderedAt || Date.now() - renderedAt >= MAX_SNAPSHOT_AGE}
    >
      <App />
    </PortfolioProvider>
  </React.StrictMode>
);

if (snapshot) {
  ReactDOM.hydrateRoot(root, app);
} else {
  ReactDOM.createRoot(root).render(app);
}
