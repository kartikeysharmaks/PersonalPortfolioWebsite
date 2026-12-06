import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useState,
} from "react";
import { fetchPortfolioData, readPortfolioCache } from "../lib/sanity";

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children, initialPortfolio, refresh = true }) {
  const [portfolio, setPortfolio] = useState(() => initialPortfolio ?? readPortfolioCache());
  const [loading, setLoading] = useState(!portfolio);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!refresh) return undefined;
    let cancelled = false;

    async function updatePortfolio() {
      try {
        const data = await fetchPortfolioData();
        if (cancelled) return;
        if (initialPortfolio) {
          // The API and pre-render share the same projection. Preserve the hydrated tree
          // when refreshing an older snapshot returns the same content.
          if (JSON.stringify(initialPortfolio) !== JSON.stringify(data)) {
            startTransition(() => setPortfolio(data));
          }
        } else {
          setPortfolio(data);
        }
        setError(null);
      } catch (err) {
        if (!cancelled && !portfolio) {
          setError(err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    let refreshTask;
    if (!initialPortfolio) {
      updatePortfolio();
    } else if (typeof window.requestIdleCallback === "function") {
      const task = window.requestIdleCallback(updatePortfolio, { timeout: 3000 });
      refreshTask = () => window.cancelIdleCallback(task);
    } else {
      const task = window.setTimeout(updatePortfolio, 1000);
      refreshTask = () => window.clearTimeout(task);
    }

    return () => {
      cancelled = true;
      refreshTask?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, initialPortfolio]);

  return (
    <PortfolioContext.Provider value={{ portfolio, loading, error }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within PortfolioProvider");
  }
  return ctx;
}
