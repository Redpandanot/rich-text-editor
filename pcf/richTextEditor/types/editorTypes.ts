import type { Editor } from "@tiptap/react";
import type { LucideIcon } from "lucide-react";

export type RichTextEditorInstance = Editor | null;

export type ToolbarActionId =
  | "undo"
  | "redo"
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "inlineCode"
  | "bulletList"
  | "orderedList"
  | "blockquote"
  | "codeBlock"
  | "horizontalRule"
  | "link"
  | "image"
  | "insertTable"
  | "addColumnBefore"
  | "addColumnAfter"
  | "deleteColumn"
  | "addRowBefore"
  | "addRowAfter"
  | "deleteRow"
  | "mergeCells"
  | "splitCell"
  | "toggleHeaderRow"
  | "deleteTable"
  | "clearFormatting";

export interface ToolbarAction {
  id: ToolbarActionId;
  label: string;
  icon: LucideIcon;
}

export interface ToolbarGroup {
  id: string;
  actions: ToolbarAction[];
}

export interface InsertImagePayload {
  src: string;
  alt?: string;
  title?: string;
}
