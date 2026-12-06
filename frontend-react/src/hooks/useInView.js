import { useEffect, useRef, useState } from "react";

const revealCallbacks = new WeakMap();
let revealObserver;

export function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || inView) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          revealCallbacks.get(entry.target)?.();
          revealCallbacks.delete(entry.target);
        }
      }, { threshold: 0.15, rootMargin: "-60px" });
    }

    revealCallbacks.set(element, () => setInView(true));
    revealObserver.observe(element);
    return () => {
      revealObserver.unobserve(element);
      revealCallbacks.delete(element);
    };
  }, [inView]);

  return [ref, inView];
}
