import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
export type Route = {
  page: "home" | "viewer" | "list" | "detail" | "search" | "admin";
  id?: string;
};
export function readRoute(): Route {
  const hash = location.hash;
  if (hash === "#admin") return { page: "admin" };
  if (hash === "#/read") return { page: "viewer" };
  if (hash === "#/list") return { page: "list" };
  if (hash.startsWith("#/quotes/")) {
    try {
      return { page: "detail", id: decodeURIComponent(hash.slice(9)) };
    } catch {
      return { page: "detail", id: "" };
    }
  }
  if (hash.startsWith("#/search/")) {
    try {
      return { page: "search", id: decodeURIComponent(hash.slice(9)) };
    } catch {
      return { page: "search", id: "" };
    }
  }
  return { page: "home" };
}
export function routeHash(route: Route) {
  if (route.page === "search")
    return "#/search/" + encodeURIComponent(route.id || "");
  return route.page === "detail"
    ? "#/quotes/" + encodeURIComponent(route.id || "")
    : (
        { home: "", viewer: "#/read", list: "#/list", admin: "#admin" } as const
      )[route.page];
}
export function useNavigation() {
  const [route, setRoute] = useState<Route>(readRoute),
    [motion, setMotion] = useState<"forward" | "back" | null>(null);
  const current = useRef(route),
    transition = useRef<ViewTransition | null>(null);
  function update(next: Route, prepare = () => {}, history = true) {
    const direction =
      current.current.page === "home" && next.page === "viewer"
        ? "forward"
        : current.current.page !== "home" && next.page === "home"
          ? "back"
          : null;
    transition.current?.skipTransition();
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const commit = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      flushSync(() => {
        prepare();
        setRoute(next);
        current.current = next;
      });
      if (history)
        window.history.pushState(
          null,
          "",
          location.pathname + location.search + routeHash(next),
        );
    };
    if (!direction || reduced || !document.startViewTransition) {
      setMotion(reduced ? null : direction);
      commit();
      return;
    }
    setMotion(null);
    document.documentElement.dataset.pageDirection = direction;
    const active = document.startViewTransition(commit);
    transition.current = active;
    void active.finished
      .catch(() => {})
      .finally(() => {
        if (transition.current === active) {
          transition.current = null;
          delete document.documentElement.dataset.pageDirection;
        }
      });
  }
  useEffect(() => {
    const handle = () => {
      const next = readRoute();
      if (routeHash(next) !== routeHash(current.current))
        update(next, undefined, false);
    };
    window.addEventListener("popstate", handle);
    window.addEventListener("hashchange", handle);
    return () => {
      window.removeEventListener("popstate", handle);
      window.removeEventListener("hashchange", handle);
      transition.current?.skipTransition();
    };
  }, []);
  return {
    route,
    navigate: update,
    motion,
    clearMotion: () => setMotion(null),
  };
}
