"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import CloseOnNavigate from "./CloseOnNavigate";
import SearchBar from "./SearchBar";

// A search button in the navbar. It opens the full search (with live
// suggestions) in a glass panel that drops under the navbar.
export default function SearchToggle({ className }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) =>
      rootRef.current?.contains(e.target) || setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="contents">
      <CloseOnNavigate onNavigate={() => setOpen(false)} />
      <button
        type="button"
        aria-label={open ? "Close search" : "Search products"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={className}
      >
        <Icon name={open ? "close" : "search"} className="text-title-lg" />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full mt-3 rounded-3xl border border-white bg-white/90 p-gutter-md shadow-[0_24px_60px_-20px_rgba(0,55,64,0.45)] backdrop-blur-xl">
          <SearchBar autoFocus />
        </div>
      )}
    </div>
  );
}
