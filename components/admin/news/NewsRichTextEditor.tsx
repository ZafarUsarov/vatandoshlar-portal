"use client";
import { useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle, Color, FontSize } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import { escapeNewsText, NEWS_RICH_PREFIX, newsRichClass } from "@/lib/news/rich-text";

export default function NewsRichTextEditor({ name, initial, disabled, locale, label }: { name: string; initial: string[]; disabled: boolean; locale: "uz" | "de"; label: string }) {
  const de = locale === "de";
  const original = initial.join("\n\n");
  const [value, setValue] = useState(original);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      TextStyle,
      Color,
      FontSize,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"], alignments: ["left", "center", "right"] }),
      StarterKit.configure({ heading: { levels: [2, 3] }, code: false, codeBlock: false, horizontalRule: false, link: { openOnClick: false, protocols: ["https", "http", "mailto"] } })],
    content: original.startsWith(NEWS_RICH_PREFIX) ? original.slice(NEWS_RICH_PREFIX.length) : initial.map(p => `<p>${escapeNewsText(p)}</p>`).join(""),
    editorProps: { attributes: { class: `${newsRichClass} min-h-64 p-4 outline-none`, "aria-label": label, role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => setValue(editor.isEmpty ? "" : NEWS_RICH_PREFIX + editor.getHTML()),
  });
  const active = useEditorState({ editor, selector: ({ editor: e }) => ({ bold: e?.isActive("bold"), italic: e?.isActive("italic"), underline: e?.isActive("underline"), h2: e?.isActive("heading", { level: 2 }), h3: e?.isActive("heading", { level: 3 }), ul: e?.isActive("bulletList"), ol: e?.isActive("orderedList"), quote: e?.isActive("blockquote"), link: e?.isActive("link") }) });
  const tools = editor ? [
    { text: "B", label: de ? "Fett" : "Qalin", active: active?.bold, run: () => editor.chain().focus().toggleBold().run() },
    { text: "I", label: de ? "Kursiv" : "Kursiv", active: active?.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { text: "U", label: de ? "Unterstrichen" : "Tagiga çiziş", active: active?.underline, run: () => editor.chain().focus().toggleUnderline().run() },
    { text: "H2", label: "H2", active: active?.h2, run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { text: "H3", label: "H3", active: active?.h3, run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { text: "• List", label: de ? "Aufzählung" : "Röyxat", active: active?.ul, run: () => editor.chain().focus().toggleBulletList().run() },
    { text: "1. List", label: de ? "Nummerierung" : "Raqamli röyxat", active: active?.ol, run: () => editor.chain().focus().toggleOrderedList().run() },
    { text: "❝", label: de ? "Zitat" : "Iqtibos", active: active?.quote, run: () => editor.chain().focus().toggleBlockquote().run() },
    { text: "Link", label: de ? "Link bearbeiten" : "Havola", active: active?.link, run: () => { const url = window.prompt("URL", editor.getAttributes("link").href ?? "https://"); if (url === null) return; if (!url) editor.chain().focus().extendMarkRange("link").unsetLink().run(); else if (/^https?:\/\//i.test(url)) editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run(); } },
    { text: "↶", label: de ? "Rückgängig" : "Ortga", active: false, run: () => editor.chain().focus().undo().run() },
    { text: "↷", label: de ? "Wiederholen" : "Qaytarış", active: false, run: () => editor.chain().focus().redo().run() },
  ] : [];
  return <div className="mt-2 overflow-hidden rounded-xl border border-slate-300 font-normal dark:border-slate-700">
    <input type="hidden" name={name} value={value} />
    <div role="group" aria-label={de ? "Textformatierung" : "Matn formati"} className="flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800">
      {editor && <>
        <select
          aria-label={de ? "Schriftgröße" : "Matn ölçami"}
          title={de ? "Schriftgröße" : "Matn ölçami"}
          disabled={disabled}
          value={editor.getAttributes("textStyle").fontSize ?? ""}
          onChange={event => {
            const size = event.target.value;
            if (size) editor.chain().focus().setFontSize(size).run();
            else editor.chain().focus().unsetFontSize().run();
          }}
          className="min-h-9 rounded border border-slate-300 bg-transparent px-2 text-sm dark:border-slate-600"
        >
          <option value="">{de ? "Standard" : "Standart"}</option>
          {[12, 14, 16, 18, 20, 24, 28, 32].map(size =>
            <option key={size} value={`${size}px`}>{size} px</option>
          )}
        </select>
        <label className="flex items-center gap-1 rounded px-2 text-sm">
          A
          <input type="color" disabled={disabled}
            aria-label={de ? "Textfarbe" : "Matn rangi"}
            defaultValue="#059669"
            onChange={event => editor.chain().focus().setColor(event.target.value).run()}
            className="h-7 w-7 cursor-pointer"
          />
        </label>
        <label className="flex items-center gap-1 rounded px-2 text-sm">
          {de ? "Hintergrund" : "Fon"}
          <input type="color" disabled={disabled}
            aria-label={de ? "Hintergrundfarbe" : "Fon rangi"}
            defaultValue="#fef08a"
            onChange={event => editor.chain().focus().setHighlight({ color: event.target.value }).run()}
            className="h-7 w-7 cursor-pointer"
          />
        </label>
        {(["left", "center", "right"] as const).map(alignment =>
          <button key={alignment} type="button" disabled={disabled}
            onMouseDown={event => event.preventDefault()}
            onClick={() => editor.chain().focus().setTextAlign(alignment).run()}
            className="min-h-9 rounded px-2 text-sm hover:bg-slate-200 dark:hover:bg-slate-700">
            {alignment === "left" ? (de ? "Links" : "Chap") : alignment === "center" ? (de ? "Mitte" : "Markaz") : (de ? "Rechts" : "Öng")}
          </button>
        )}
        <button type="button" disabled={disabled}
          onMouseDown={event => event.preventDefault()}
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().unsetTextAlign().run()}
          className="min-h-9 rounded px-2 text-sm hover:bg-slate-200 dark:hover:bg-slate-700">
          {de ? "Format löschen" : "Formatni tozalaş"}
        </button>
      </>}
      {tools.map(tool => <button key={tool.text} type="button" title={tool.label} aria-label={tool.label} aria-pressed={tool.active ?? false} disabled={disabled} onMouseDown={e => e.preventDefault()} onClick={tool.run} className={`min-h-9 rounded px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-emerald-600 ${tool.active ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-white" : "hover:bg-slate-200 dark:hover:bg-slate-700"}`}>{tool.text}</button>)}
    </div>
    <div inert={disabled}><EditorContent editor={editor} /></div>
  </div>;
}
