// Centered card used by the login and register pages.
export default function AuthCard({ title, subtitle, children }) {
  return (
    <section className="max-w-7xl mx-auto px-page-margin py-section flex justify-center">
      <div className="w-full max-w-md rounded-md border border-outline-variant bg-surface p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-primary">
            {title}
          </h1>
          {subtitle && (
            <p className="font-body text-body-md text-on-surface-variant">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </div>
    </section>
  );
}
