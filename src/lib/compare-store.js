"use client";

import { useSyncExternalStore } from "react";

// The compare list, kept in the browser (localStorage) so it survives page
// loads and needs no login. Up to MAX products, all from one first-level
// category. Each item: { id, slug, title, image, categoryId, categoryName }.

export const MAX_COMPARE = 4;
const KEY = "amigos-compare";
const EVENT = "amigos-compare-change";
const EMPTY = [];

let lastRaw = null;
let lastList = EMPTY;

function read() {
  try {
    const raw = localStorage.getItem(KEY) ?? "[]";
    if (raw !== lastRaw) {
      lastRaw = raw;
      const list = JSON.parse(raw);
      lastList = Array.isArray(list) ? list.slice(0, MAX_COMPARE) : EMPTY;
    }
    return lastList;
  } catch {
    return EMPTY;
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage full or blocked: the list just isn't kept.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useCompareList() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

// Returns "added", "full" or "other-category" (nothing changed for the last two).
export function addToCompare(item) {
  const list = read();
  if (list.some((x) => x.id === item.id)) return "added";
  if (list.length && list[0].categoryId !== item.categoryId)
    return "other-category";
  if (list.length >= MAX_COMPARE) return "full";
  write([...list, item]);
  return "added";
}

export function replaceCompare(item) {
  write([item]);
}

export function removeFromCompare(id) {
  write(read().filter((x) => x.id !== id));
}

// Products no longer on sale drop out (the Compare page reports them).
export function removeMissingFromCompare(ids) {
  const list = read();
  const next = list.filter((x) => !ids.includes(x.id));
  if (next.length !== list.length) write(next);
}

export function clearCompare() {
  write([]);
}
