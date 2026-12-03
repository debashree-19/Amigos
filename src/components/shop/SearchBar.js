import Form from "next/form";
import Icon from "@/components/ui/Icon";

export default function SearchBar() {
  return (
    <Form
      action="/search"
      role="search"
      className="flex items-center w-full rounded-md bg-surface-container-low border border-outline-variant px-gutter-md py-gutter-xs focus-within:border-secondary focus-within:bg-surface transition-colors"
    >
      <input
        name="q"
        type="search"
        aria-label="Search products"
        placeholder="Search oscilloscopes, model numbers, multimeters..."
        className="w-full bg-transparent border-none outline-none font-body text-body-md text-on-surface placeholder:text-outline p-0 py-1"
      />
      <button
        type="submit"
        aria-label="Search"
        className="inline-flex items-center justify-center text-secondary hover:text-primary p-gutter-xs transition-colors"
      >
        <Icon name="search" className="text-title-lg" />
      </button>
    </Form>
  );
}
