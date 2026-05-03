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
  | "alignLeft"
  | "alignCenter"
  | "alignRight"
  | "alignJustify"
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

export type ToolbarAction = {
  id: ToolbarActionId;
  label: string;
  icon: LucideIcon;
};

export type ToolbarGroup = {
  id: string;
  actions: ToolbarAction[];
};

export type InsertImagePayload = {
  src: string;
  alt?: string;
  title?: string;
};
