"use client";

import { useState } from "react";
import { sendEnquiry } from "@/app/(shop)/contact/actions";
import { useFormAction } from "@/components/admin/useFormAction";
import FormAlert from "@/components/shop/FormAlert";
import Icon from "@/components/ui/Icon";

const input =
  "w-full rounded border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-on-surface outline-none focus:border-secondary";

// The Contact Us enquiry form. `defaults` pre-fills name, email, phone (for
// logged-in customers) and the subject (from a product's Request a Quote).
export default function ContactForm({ defaults }) {
  const [round, setRound] = useState(0);
  return (
    <Form
      key={round}
      defaults={round ? { ...defaults, subject: "" } : defaults}
      onAgain={() => setRound((r) => r + 1)}
    />
  );
}

function Form({ defaults, onAgain }) {
  const [result, onSubmit, pending] = useFormAction(sendEnquiry);
  const f = result?.fields ?? {};

  if (result?.ok)
    return (
      <output className="flex flex-col items-start gap-gutter-md rounded-md bg-primary-container p-gutter-lg">
        <Icon name="check_circle" className="text-primary" />
        <h3 className="font-headline text-headline-md text-primary">
          Thank you, your enquiry has been sent
        </h3>
        <p className="font-body text-body-md text-on-primary-container">
          Our team will get in touch with you soon. For anything urgent, please
          call or WhatsApp us.
        </p>
        <button
          type="button"
          onClick={onAgain}
          className="font-label text-label-lg text-secondary underline"
        >
          Send another enquiry
        </button>
      </output>
    );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
    >
      <div className="sm:col-span-2">
        <FormAlert message={result?.error} />
      </div>
      {/* Hidden from people; a bot that fills it is ignored. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <Field
        name="name"
        label="Full name"
        autoComplete="name"
        defaultValue={defaults.name}
        error={f.name}
      />
      <Field
        name="company"
        label="Company / organisation (optional)"
        autoComplete="organization"
        defaultValue={defaults.company}
        error={f.company}
      />
      <Field
        name="email"
        label="Email address"
        type="email"
        autoComplete="email"
        defaultValue={defaults.email}
        error={f.email}
      />
      <Field
        name="phone"
        label="Mobile number"
        type="tel"
        autoComplete="tel"
        defaultValue={defaults.phone}
        error={f.phone}
      />
      <Field
        name="subject"
        label="Product / enquiry subject (optional)"
        defaultValue={defaults.subject}
        error={f.subject}
        wide
      />
      <div className="sm:col-span-2 flex flex-col gap-gutter-xs">
        <label
          htmlFor="message"
          className="font-label text-label-sm text-on-surface"
        >
          Your message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          maxLength={3000}
          defaultValue={defaults.message}
          aria-invalid={Boolean(f.message)}
          aria-describedby={f.message ? "message-error" : undefined}
          className={input}
        />
        <FieldError id="message-error" message={f.message} />
      </div>
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-secondary text-on-secondary font-label text-label-lg shadow-md hover:opacity-90 disabled:opacity-60"
        >
          <Icon name="send" />
          {pending ? "Sending..." : "Submit Enquiry"}
        </button>
      </div>
    </form>
  );
}

function Field({ name, label, error, wide, ...rest }) {
  return (
    <div
      className={`flex flex-col gap-gutter-xs ${wide ? "sm:col-span-2" : ""}`}
    >
      <label
        htmlFor={name}
        className="font-label text-label-sm text-on-surface"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={input}
        {...rest}
      />
      <FieldError id={`${name}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="font-body text-body-sm text-error">
      {message}
    </p>
  );
}
