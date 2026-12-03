// URL slug from a name. Shared by the catalogue import and the admin forms.
export function slugify(text) {
  return String(text)
    .replace(/[¼-¾⅐-⅞]/g, (m) => ` ${m}`) // "3¾" -> "3 ¾", so it slugs to "3-3-4"
    .normalize("NFKD") // "¾" -> "3⁄4", "é" -> "e" + accent
    .replace(/⁄/g, "-") // fraction slash
    .replace(/[̀-ͯ]/g, "") // accents
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
