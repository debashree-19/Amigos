"use client";

import Image from "@tiptap/extension-image";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { IMAGE_ACCEPT, uploadImage } from "./upload-image";

// Only what the site's sanitizer keeps: headings 2–3, paragraphs, bold, italic,
// underline, lists, links and images.
const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
  Image,
];

// Article content. Keeps the HTML in a hidden input named `name`.
export default function RichTextEditor({
  name,
  defaultValue,
  folder,
  invalid,
}) {
  const [html, setHtml] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInput = useRef(null);

  const editor = useEditor({
    extensions,
    content: defaultValue ?? "",
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: { class: "outline-none min-h-96 px-gutter-md py-gutter-sm" },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  async function addImage(file) {
    setUploadError("");
    setBusy(true);
    try {
      const { url } = await uploadImage(file, folder);
      editor.chain().focus().setImage({ src: url, alt: "" }).run();
    } catch (err) {
      setUploadError(err.message || "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function editLink() {
    const current = editor.getAttributes("link").href ?? "";
    const href = window.prompt(
      "Link address (leave empty to remove the link)",
      current,
    );
    if (href === null) return;
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!href.trim()) chain.unsetLink().run();
    else if (!/^https:\/\//i.test(href.trim()))
      window.alert("Use a full address starting with https://");
    else chain.setLink({ href: href.trim() }).run();
  }

  const tools = editor
    ? [
        [
          "Heading",
          "title",
          () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          editor.isActive("heading", { level: 2 }),
        ],
        [
          "Subheading",
          "format_size",
          () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
          editor.isActive("heading", { level: 3 }),
        ],
        [
          "Bold",
          "format_bold",
          () => editor.chain().focus().toggleBold().run(),
          editor.isActive("bold"),
        ],
        [
          "Italic",
          "format_italic",
          () => editor.chain().focus().toggleItalic().run(),
          editor.isActive("italic"),
        ],
        [
          "Underline",
          "format_underlined",
          () => editor.chain().focus().toggleUnderline().run(),
          editor.isActive("underline"),
        ],
        [
          "Bulleted list",
          "format_list_bulleted",
          () => editor.chain().focus().toggleBulletList().run(),
          editor.isActive("bulletList"),
        ],
        [
          "Numbered list",
          "format_list_numbered",
          () => editor.chain().focus().toggleOrderedList().run(),
          editor.isActive("orderedList"),
        ],
        ["Link", "link", editLink, editor.isActive("link")],
        ["Image", "image", () => fileInput.current?.click(), false],
        ["Undo", "undo", () => editor.chain().focus().undo().run(), false],
        ["Redo", "redo", () => editor.chain().focus().redo().run(), false],
      ]
    : [];

  return (
    <div className="flex flex-col gap-gutter-xs">
      <input type="hidden" name={name} value={html} />
      <input
        ref={fileInput}
        type="file"
        accept={IMAGE_ACCEPT}
        className="hidden"
        aria-label="Upload an image into the article"
        onChange={(e) => e.target.files?.[0] && addImage(e.target.files[0])}
      />
      <div
        className={`rounded border bg-surface ${invalid ? "border-error" : "border-outline-variant"} focus-within:border-secondary`}
      >
        <div
          role="toolbar"
          aria-label="Formatting"
          className="flex flex-wrap gap-1 border-b border-outline-variant p-gutter-xs"
        >
          {tools.map(([label, icon, run, active]) => (
            <button
              key={label}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={active}
              disabled={label === "Image" && busy}
              onClick={run}
              className={`w-9 h-9 rounded flex items-center justify-center hover:bg-surface-container disabled:opacity-50 ${
                active
                  ? "bg-primary-container text-primary"
                  : "text-on-surface-variant"
              }`}
            >
              <Icon name={icon} className="text-title-lg" />
            </button>
          ))}
          {busy && (
            <span className="self-center font-body text-body-sm text-on-surface-variant">
              Uploading image…
            </span>
          )}
        </div>
        <EditorContent
          editor={editor}
          className="font-body text-body-md text-on-surface [&_h2]:font-headline [&_h2]:text-headline-md [&_h2]:mt-gutter-md [&_h2]:mb-gutter-xs [&_h3]:font-title [&_h3]:text-title-lg [&_h3]:mt-gutter-sm [&_p]:my-gutter-xs [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-gutter-lg [&_ol]:pl-gutter-lg [&_a]:text-primary [&_a]:underline [&_img]:max-w-full [&_img]:rounded [&_img]:my-gutter-sm [&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-secondary"
        />
      </div>
      {uploadError && (
        <p role="alert" className="font-body text-body-sm text-error">
          {uploadError}
        </p>
      )}
    </div>
  );
}
