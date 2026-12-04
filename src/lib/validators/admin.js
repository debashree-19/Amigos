import { z } from "zod";

export const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id");

export const slug = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and hyphens only",
  )
  .max(120);

// An image uploaded through ImageUploader. Only images in our own Cloudinary
// account and in the expected folder are accepted.
export function imageField(folder) {
  const base = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/`;
  return z.object({
    url: z.string().startsWith(base, "Invalid image"),
    publicId: z.string().startsWith(`amigos/${folder}/`, "Invalid image"),
    alt: z.string().trim().max(200).optional(),
  });
}

// Value of a hidden input holding JSON. Bad JSON becomes undefined so zod reports it.
export function parseJson(value) {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

// zod issues keyed by their full path, e.g. { "variants.2.price": "…" },
// for forms with repeated rows. The first message for each path wins.
export function pathErrors(zodError) {
  const out = {};
  for (const issue of zodError.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

// When the Slug box was left empty, the slug was made from the name, so a slug
// error under the empty box says which slug that was.
export function slugMadeFromName(errors, typedSlug, madeSlug) {
  if (typedSlug || !errors.slug || !madeSlug) return errors;
  return {
    ...errors,
    slug: `${errors.slug.replace(/\.$/, "")} ("${madeSlug}", made from the name). Enter a different slug.`,
  };
}
