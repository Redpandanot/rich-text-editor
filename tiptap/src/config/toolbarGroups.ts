import {
  Bold,
  Code,
  Code2,
  // Eraser,
  Heading1,
  Heading2,
  Heading3,
  Image,
  Italic,
  // Link,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Plus,
  Quote,
  Redo2,
  Strikethrough,
  Table,
  Trash2,
  Underline,
  Undo2,
} from "lucide-react";

import type { ToolbarGroup } from "../types/editorTypes";

export const toolbarGroups: ToolbarGroup[] = [
  {
    id: "history",
    actions: [
      { id: "undo", label: "Undo", icon: Undo2 },
      { id: "redo", label: "Redo", icon: Redo2 },
    ],
  },
  {
    id: "blocks",
    actions: [
      { id: "paragraph", label: "Paragraph", icon: Pilcrow },
      { id: "heading1", label: "Heading 1", icon: Heading1 },
      { id: "heading2", label: "Heading 2", icon: Heading2 },
      { id: "heading3", label: "Heading 3", icon: Heading3 },
    ],
  },
  {
    id: "marks",
    actions: [
      { id: "bold", label: "Bold", icon: Bold },
      { id: "italic", label: "Italic", icon: Italic },
      { id: "underline", label: "Underline", icon: Underline },
      { id: "strike", label: "Strikethrough", icon: Strikethrough },
      { id: "inlineCode", label: "Inline code", icon: Code },
    ],
  },
  {
    id: "lists",
    actions: [
      { id: "bulletList", label: "Bullet list", icon: List },
      { id: "orderedList", label: "Ordered list", icon: ListOrdered },
      { id: "blockquote", label: "Blockquote", icon: Quote },
      { id: "codeBlock", label: "Code block", icon: Code2 },
      { id: "horizontalRule", label: "Horizontal rule", icon: Minus },
    ],
  },
  // {
  //   id: "alignment",
  //   actions: [
  //     { id: "alignLeft", label: "Align left", icon: AlignLeft },
  //     { id: "alignCenter", label: "Align center", icon: AlignCenter },
  //     { id: "alignRight", label: "Align right", icon: AlignRight },
  //     { id: "alignJustify", label: "Justify", icon: AlignJustify },
  //   ],
  // },
  {
    id: "insert",
    actions: [
      // { id: "link", label: "Add or remove link", icon: Link },
      { id: "image", label: "Insert image", icon: Image },
      { id: "insertTable", label: "Insert table", icon: Table },
      // { id: "clearFormatting", label: "Clear formatting", icon: Eraser },
    ],
  },
  {
    id: "table",
    actions: [
      { id: "addColumnBefore", label: "Column before", icon: Plus },
      { id: "addColumnAfter", label: "Column after", icon: Plus },
      { id: "deleteColumn", label: "Delete column", icon: Minus },
      { id: "addRowBefore", label: "Row before", icon: Plus },
      { id: "addRowAfter", label: "Row after", icon: Plus },
      { id: "deleteRow", label: "Delete row", icon: Minus },
      { id: "toggleHeaderRow", label: "Toggle header row", icon: Table },
      { id: "deleteTable", label: "Delete table", icon: Trash2 },
    ],
  },
];
