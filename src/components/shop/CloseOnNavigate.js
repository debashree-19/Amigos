"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect } from "react";

function Watch({ onNavigate }) {
  const pathname = usePathname();
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger, not a value used inside
  useEffect(() => onNavigate(), [pathname]);
  return null;
}

// Calls onNavigate when the page changes. The current path is request data, so
// it is read inside <Suspense> (Cache Components) and the menu around it still
// renders in the static shell.
export default function CloseOnNavigate({ onNavigate }) {
  return (
    <Suspense fallback={null}>
      <Watch onNavigate={onNavigate} />
    </Suspense>
  );
}
