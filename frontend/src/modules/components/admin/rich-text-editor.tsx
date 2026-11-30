"use client";

import { ReactNode, useEffect, useRef } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { Button } from "@/components/ui/button";
import { toHtml } from "@/lib/rich-text";
import { cn } from "cn";
import {
  BoldIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  Redo2Icon,
  Undo2Icon,
} from "lucide-react";

const ToolButton = ({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) => {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant={active ? "secondary" : "ghost"}
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </Button>
  );
};

const RichTextEditor = ({
  id,
  value,
  onChange,
  onBlur,
  invalid = false,
}: {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  invalid?: boolean;
}) => {
  const lastEmitted = useRef<string | null>(null);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: false,
        underline: false,
      }),
    ],
    content: toHtml(value),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id: id ?? "",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Descripción completa",
        class: "rich-text min-h-36 px-3 py-2 text-sm outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.isEmpty ? "" : editor.getHTML();
      lastEmitted.current = html;
      onChange(html);
    },
    onBlur: () => onBlur?.(),
  });

  // the form can change the value from outside (loading a product, reset)
  useEffect(() => {
    if (!editor || value === lastEmitted.current) return;
    editor.commands.setContent(toHtml(value), { emitUpdate: false });
  }, [editor, value]);

  const state = useEditorState({
    editor,
    selector: ({ editor }) => {
      return {
        bold: editor?.isActive("bold") ?? false,
        italic: editor?.isActive("italic") ?? false,
        bullet: editor?.isActive("bulletList") ?? false,
        ordered: editor?.isActive("orderedList") ?? false,
        canUndo: editor?.can().undo() ?? false,
        canRedo: editor?.can().redo() ?? false,
      };
    },
  });

  return (
    <div
      className={cn(
        "bg-input/50 focus-within:border-ring focus-within:ring-ring/30 rounded-2xl border transition-[color,box-shadow] focus-within:ring-3",
        invalid ? "border-destructive" : "border-transparent",
      )}
    >
      <div className="border-border/60 flex flex-wrap items-center gap-1 border-b p-1">
        <ToolButton
          label="Negrilla"
          active={state?.bold}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <BoldIcon />
        </ToolButton>
        <ToolButton
          label="Cursiva"
          active={state?.italic}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <ItalicIcon />
        </ToolButton>
        <ToolButton
          label="Lista con viñetas"
          active={state?.bullet}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <ListIcon />
        </ToolButton>
        <ToolButton
          label="Lista numerada"
          active={state?.ordered}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrderedIcon />
        </ToolButton>
        <ToolButton
          label="Deshacer"
          active={state?.canUndo}
          onClick={() => editor?.chain().focus().undo().run()}
        >
          <Undo2Icon />
        </ToolButton>
        <ToolButton
          label="Rehacer"
          active={state?.canRedo}
          onClick={() => editor?.chain().focus().redo().run()}
        >
          <Redo2Icon />
        </ToolButton>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
};

export default RichTextEditor;
