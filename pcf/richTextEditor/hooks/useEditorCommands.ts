import { useCallback } from "react";
import type { Editor } from "@tiptap/react";

import type { ToolbarActionId } from "../types/editorTypes";

const headingLevels = {
  heading1: 1,
  heading2: 2,
  heading3: 3,
} as const;

export function useEditorCommands(editor: Editor | null) {
  const runAction = useCallback(
    (actionId: ToolbarActionId) => {
      if (!editor) {
        return;
      }

      const chain = editor.chain().focus();

      switch (actionId) {
        case "undo":
          editor.commands.undo();
          break;
        case "redo":
          editor.commands.redo();
          break;
        case "paragraph":
          chain.setParagraph().run();
          break;
        case "heading1":
        case "heading2":
        case "heading3":
          chain.toggleHeading({ level: headingLevels[actionId] }).run();
          break;
        case "bold":
          chain.toggleBold().run();
          break;
        case "italic":
          chain.toggleItalic().run();
          break;
        case "underline":
          chain.toggleUnderline().run();
          break;
        case "strike":
          chain.toggleStrike().run();
          break;
        case "inlineCode":
          chain.toggleCode().run();
          break;
        case "bulletList":
          chain.toggleBulletList().run();
          break;
        case "orderedList":
          chain.toggleOrderedList().run();
          break;
        case "blockquote":
          chain.toggleBlockquote().run();
          break;
        case "codeBlock":
          chain.toggleCodeBlock().run();
          break;
        case "horizontalRule":
          chain.setHorizontalRule().run();
          break;
        case "link": {
          if (editor.isActive("link")) {
            chain.unsetLink().run();
            break;
          }

          const previousUrl = editor.getAttributes("link").href as
            | string
            | undefined;
          const url = globalThis.prompt?.("Enter link URL", previousUrl ?? "");

          if (url === undefined || url === null) {
            break;
          }

          if (!url.trim()) {
            chain.unsetLink().run();
            break;
          }

          chain.extendMarkRange("link").setLink({ href: url.trim() }).run();
          break;
        }
        case "image":
          break;
        case "clearFormatting":
          chain.unsetAllMarks().clearNodes().run();
          break;
        case "insertTable":
          chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
          break;
        case "addColumnBefore":
          chain.addColumnBefore().run();
          break;
        case "addColumnAfter":
          chain.addColumnAfter().run();
          break;
        case "deleteColumn":
          chain.deleteColumn().run();
          break;
        case "addRowBefore":
          chain.addRowBefore().run();
          break;
        case "addRowAfter":
          chain.addRowAfter().run();
          break;
        case "deleteRow":
          chain.deleteRow().run();
          break;
        case "mergeCells":
          chain.mergeCells().run();
          break;
        case "splitCell":
          chain.splitCell().run();
          break;
        case "toggleHeaderRow":
          chain.toggleHeaderRow().run();
          break;
        case "deleteTable":
          chain.deleteTable().run();
          break;
      }
    },
    [editor],
  );

  return {
    runAction,
  };
}
