"use client";

import { createContext, useContext, useState } from "react";

// The model chosen on a product page, shared by the buy box and the Models table.
const ModelChoiceContext = createContext(null);

export function ModelChoiceProvider({ initialSku, children }) {
  const [sku, setSku] = useState(initialSku);
  return (
    <ModelChoiceContext.Provider value={{ sku, setSku }}>
      {children}
    </ModelChoiceContext.Provider>
  );
}

export const useModelChoice = () => useContext(ModelChoiceContext);

// "Select" in the Models table: picks the model in the buy box and scrolls to it.
export function SelectModelButton({ sku }) {
  const { sku: current, setSku } = useModelChoice();
  const selected = current === sku;
  return (
    <button
      type="button"
      onClick={() => {
        setSku(sku);
        document
          .getElementById("buy-box")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }}
      aria-pressed={selected}
      aria-label={`Select ${sku}`}
      className={`px-gutter-md py-gutter-xs rounded font-label text-label-sm whitespace-nowrap ${
        selected
          ? "bg-secondary text-on-secondary"
          : "border border-secondary text-secondary hover:bg-secondary hover:text-on-secondary"
      }`}
    >
      {selected ? "Selected" : "Select"}
    </button>
  );
}
