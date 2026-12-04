import sanitizeHtml from "sanitize-html";

// Product descriptions are HTML copied from the brands' websites. Only plain
// content tags survive: no scripts, styles, classes, forms or event handlers.
// Links open in a new tab; images must be on our own Cloudinary account
// (`allowExternalImages` is only for the import's dry-run previews).
export function sanitizeDescription(
  html,
  { allowExternalImages = false } = {},
) {
  const cloudinary = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
  const clean = sanitizeHtml(String(html ?? ""), {
    allowedTags: [
      "h2",
      "h3",
      "h4",
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "sub",
      "sup",
      "ul",
      "ol",
      "li",
      "table",
      "thead",
      "tbody",
      "tr",
      "th",
      "td",
      "img",
      "a",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan"],
    },
    allowedSchemes: ["https"],
    transformTags: {
      h1: "h3",
      h5: "h4",
      h6: "h4",
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          href: attribs.href,
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
    },
    exclusiveFilter: (frame) =>
      (frame.tag === "img" &&
        !allowExternalImages &&
        !frame.attribs.src?.startsWith(cloudinary)) ||
      (["p", "li", "h2", "h3", "h4", "strong", "span", "a"].includes(
        frame.tag,
      ) &&
        !frame.text.trim() &&
        !frame.mediaChildren?.length),
  });
  return clean.replace(/\n{3,}/g, "\n\n").trim();
}
