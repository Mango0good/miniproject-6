import { useSyncExternalStore } from "react";

const QUERIES = ["(max-width: 599px)", "(max-width: 1023px)"];

function getColumns() {
  if (typeof window === "undefined") return 4;
  if (window.matchMedia(QUERIES[0]).matches) return 2;
  if (window.matchMedia(QUERIES[1]).matches) return 3;
  return 4;
}

function subscribe(callback) {
  const lists = QUERIES.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", callback));
  return () => lists.forEach((list) => list.removeEventListener("change", callback));
}

// 화면 너비에 따른 선반 열 수 (4 / 3 / 2)
export default function useColumns() {
  return useSyncExternalStore(subscribe, getColumns, () => 4);
}
