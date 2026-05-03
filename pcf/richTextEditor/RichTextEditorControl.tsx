import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";

import { ImageInsertDialog } from "./components/ImageInsertDialog";
import { Toolbar } from "./components/Toolbar";
import { ResizableImage } from "./extensions/ResizableImage";
import { useEditorCommands } from "./hooks/useEditorCommands";
import type { InsertImagePayload } from "./types/editorTypes";

interface RichTextEditorControlProps {
  value: string;
  disabled: boolean;
  height?: number;
  onChange: (html: string) => void;
}

export function RichTextEditorControl({
  value,
  disabled,
  height,
  onChange,
}: RichTextEditorControlProps) {
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const editorExtensions = useMemo(
    () => [
      StarterKit.configure({
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: "https",
        },
      }),
      ResizableImage,
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: "rte-table",
        },
      }),
      TableRow,
      TableHeader.configure({
        HTMLAttributes: {
          class: "rte-table-header",
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: "rte-table-cell",
        },
      }),
    ],
    [],
  );

  const editor = useEditor({
    extensions: editorExtensions,
    content: value || "",
    editable: !disabled,
    editorProps: {
      attributes: {
        class: "rte-editor-surface",
      },
    },
    onUpdate: ({ editor: updatedEditor }) => {
      onChange(updatedEditor.getHTML());
    },
  });

  const commands = useEditorCommands(editor);

  const insertImage = (payload: InsertImagePayload) => {
    if (!editor || disabled) {
      return false;
    }

    editor
      .chain()
      .focus()
      .insertContent({
        type: "image",
        attrs: {
          src: payload.src,
          alt: payload.alt,
          title: payload.title,
        },
      })
      .run();

    return true;
  };

  useEffect(() => {
    if (!editor) {
      return;
    }

    editor.setEditable(!disabled);
  }, [disabled, editor]);

  useEffect(() => {
    if (!editor) {
      return;
    }

    const nextValue = value || "";

    if (nextValue !== editor.getHTML()) {
      editor.commands.setContent(nextValue, { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <section
      className="rte-shell"
      style={{
        minHeight: height ? `${height}px` : undefined,
      }}
      aria-label="Rich text editor"
    >
      <Toolbar
        editor={editor}
        disabled={disabled}
        onAction={commands.runAction}
        onOpenImageDialog={() => setIsImageDialogOpen(true)}
      />
      <EditorContent editor={editor} className="rte-editor-frame" />
      <ImageInsertDialog
        isOpen={isImageDialogOpen}
        onClose={() => setIsImageDialogOpen(false)}
        onInsert={insertImage}
      />
    </section>
  );
}
