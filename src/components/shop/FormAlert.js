import Icon from "@/components/ui/Icon";

export default function FormAlert({ message }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-gutter-sm rounded border border-error bg-error/5 px-gutter-md py-gutter-sm font-body text-body-md text-error"
    >
      <Icon name="error" className="text-title-lg" />
      {message}
    </p>
  );
}
