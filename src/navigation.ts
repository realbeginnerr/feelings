import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
export type Route = {
  page:
    | "home"
    | "senses"
    | "cbt"
    | "sentences"
    | "about"
    | "viewer"
    | "detail"
    | "search"
    | "admin";
  id?: string;
};
export type Menu = "home" | "senses" | "cbt" | "sentences" | "about";
// 뷰어·상세·검색은 모두 문장 메뉴에 속한다.
export function menuOf(route: Route): Menu | null {
  if (route.page === "admin") return null;
  if (
    route.page === "home" ||
    route.page === "senses" ||
    route.page === "cbt" ||
    route.page === "about"
  )
    return route.page;
  return "sentences";
}
export function readRoute(): Route {
  const hash = location.hash;
  if (hash === "#admin") return { page: "admin" };
  if (hash === "#/senses") return { page: "senses" };
  if (hash === "#/cbt") return { page: "cbt" };
  if (hash === "#/sentences") return { page: "sentences" };
  if (hash === "#/about") return { page: "about" };
  if (hash === "#/read") return { page: "viewer" };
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
        {
          home: "",
          senses: "#/senses",
          cbt: "#/cbt",
          sentences: "#/sentences",
          about: "#/about",
          viewer: "#/read",
          admin: "#admin",
        } as const
      )[route.page];
}
export function useNavigation() {
  const [route, setRoute] = useState<Route>(readRoute),
    [motion, setMotion] = useState<"forward" | "back" | null>(null);
  const current = useRef(route),
    transition = useRef<ViewTransition | null>(null);
  function update(next: Route, prepare = () => {}, history = true) {
    const direction =
      current.current.page === "sentences" && next.page === "viewer"
        ? "forward"
        : menuOf(current.current) === "sentences" &&
            current.current.page !== "sentences" &&
            next.page === "sentences"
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
