"use client";

import { useEffect } from "react";
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function RichTextEditor({
  value,
  onChange,
  disabled = false,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        },
      }),
    ],
    content: value,
    immediatelyRender: false,
    editable: !disabled,
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getHTML()),
    editorProps: {
      attributes: {
        class:
          "min-h-64 px-4 py-3 text-admin-gray-900 outline-none dark:text-admin-gray-100 [&_h1]:mb-3 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:text-xl [&_h3]:font-semibold [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-purple-400 [&_blockquote]:pl-4 [&_blockquote]:italic [&_a]:text-purple-600 [&_a]:underline",
      },
    },
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== value) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [disabled, editor]);

  if (!editor) {
    return (
      <div className="min-h-80 rounded-lg border border-admin-gray-300 dark:border-admin-gray-600" />
    );
  }

  const buttonClass = (active: boolean) =>
    `rounded-md p-2 transition ${
      active
        ? "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
        : "text-admin-gray-600 hover:bg-admin-gray-100 dark:text-admin-gray-300 dark:hover:bg-admin-gray-700"
    }`;

  const toolbarButton = (
    label: string,
    active: boolean,
    action: () => void,
    icon: React.ReactNode,
  ) => (
    <button
      key={label}
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={action}
      className={`${buttonClass(active)} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {icon}
    </button>
  );

  const setLink = () => {
    const currentHref = editor.getAttributes("link").href || "";
    const href = window.prompt("Enter a link URL", currentHref);
    if (href === null) return;
    if (!href.trim()) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
  };

  return (
    <div className="overflow-hidden rounded-lg border border-admin-gray-300 bg-admin-white dark:border-admin-gray-600 dark:bg-admin-gray-800">
      <div
        role="toolbar"
        aria-label="Text formatting"
        className="flex flex-wrap gap-1 border-b border-admin-gray-200 p-2 dark:border-admin-gray-700"
      >
        {toolbarButton("Bold", editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), <Bold size={16} />)}
        {toolbarButton("Italic", editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), <Italic size={16} />)}
        {toolbarButton("Underline", editor.isActive("underline"), () => editor.chain().focus().toggleUnderline().run(), <Underline size={16} />)}
        {toolbarButton("Strikethrough", editor.isActive("strike"), () => editor.chain().focus().toggleStrike().run(), <Strikethrough size={16} />)}
        {toolbarButton("Heading 1", editor.isActive("heading", { level: 1 }), () => editor.chain().focus().toggleHeading({ level: 1 }).run(), <Heading1 size={16} />)}
        {toolbarButton("Heading 2", editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), <Heading2 size={16} />)}
        {toolbarButton("Bulleted list", editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), <List size={16} />)}
        {toolbarButton("Numbered list", editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), <ListOrdered size={16} />)}
        {toolbarButton("Quote", editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), <Quote size={16} />)}
        {toolbarButton("Link", editor.isActive("link"), setLink, <Link2 size={16} />)}
        {toolbarButton("Undo", false, () => editor.chain().focus().undo().run(), <Undo2 size={16} />)}
        {toolbarButton("Redo", false, () => editor.chain().focus().redo().run(), <Redo2 size={16} />)}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
