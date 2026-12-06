import Icon from "@/components/ui/Icon";

// A success message on a form, the green counterpart of FormAlert.
export default function FormNotice({ message }) {
  if (!message) return null;
  return (
    <output className="flex items-start gap-gutter-sm rounded border border-primary/30 bg-primary-container px-gutter-md py-gutter-sm font-body text-body-md text-on-primary-container">
      <Icon name="check_circle" size={20} className="shrink-0 mt-px" />
      {message}
    </output>
  );
}
