import * as React from "react";
import { useEditorState, type Editor } from "@tiptap/react";

import { toolbarGroups } from "../config/toolbarGroups";
import { ToolbarButton } from "./ToolbarButton";
import type { ToolbarActionId } from "../types/editorTypes";

interface ToolbarProps {
  editor: Editor | null;
  disabled: boolean;
  onAction: (actionId: ToolbarActionId) => void;
  onOpenImageDialog: () => void;
}

export function Toolbar({
  editor,
  disabled,
  onAction,
  onOpenImageDialog,
}: ToolbarProps) {
  const editorState = useEditorState({
    editor,
    selector: ({ editor: selectedEditor }) => {
      return {
        paragraph: selectedEditor?.isActive("paragraph") ?? false,
        heading1: selectedEditor?.isActive("heading", { level: 1 }) ?? false,
        heading2: selectedEditor?.isActive("heading", { level: 2 }) ?? false,
        heading3: selectedEditor?.isActive("heading", { level: 3 }) ?? false,
        bold: selectedEditor?.isActive("bold") ?? false,
        italic: selectedEditor?.isActive("italic") ?? false,
        underline: selectedEditor?.isActive("underline") ?? false,
        strike: selectedEditor?.isActive("strike") ?? false,
        inlineCode: selectedEditor?.isActive("code") ?? false,
        bulletList: selectedEditor?.isActive("bulletList") ?? false,
        orderedList: selectedEditor?.isActive("orderedList") ?? false,
        blockquote: selectedEditor?.isActive("blockquote") ?? false,
        codeBlock: selectedEditor?.isActive("codeBlock") ?? false,
        link: selectedEditor?.isActive("link") ?? false,
        inTable: selectedEditor?.isActive("table") ?? false,
      };
    },
  });

  const canRunAction = (actionId: ToolbarActionId) => {
    if (!editor || disabled) {
      return false;
    }

    const chain = editor.can().chain().focus();

    switch (actionId) {
      case "addColumnBefore":
        return chain.addColumnBefore().run();
      case "addColumnAfter":
        return chain.addColumnAfter().run();
      case "deleteColumn":
        return chain.deleteColumn().run();
      case "addRowBefore":
        return chain.addRowBefore().run();
      case "addRowAfter":
        return chain.addRowAfter().run();
      case "deleteRow":
        return chain.deleteRow().run();
      case "mergeCells":
        return chain.mergeCells().run();
      case "splitCell":
        return chain.splitCell().run();
      case "toggleHeaderRow":
        return chain.toggleHeaderRow().run();
      case "deleteTable":
        return chain.deleteTable().run();
      default:
        return true;
    }
  };

  const primaryGroups = toolbarGroups.filter((group) => group.id !== "table");
  const tableGroup = toolbarGroups.find((group) => group.id === "table");
  const showTableTools = Boolean(editorState?.inTable && tableGroup);

  return (
    <header className="rte-toolbar" aria-label="Editor toolbar">
      <div className="rte-toolbar-row">
        {primaryGroups.map((group, groupIndex) => (
          <div className="rte-toolbar-group" key={group.id}>
            {group.actions.map((action) => (
              <ToolbarButton
                key={action.id}
                icon={action.icon}
                label={action.label}
                disabled={!canRunAction(action.id)}
                isActive={Boolean(
                  editorState?.[action.id as keyof typeof editorState],
                )}
                onClick={() =>
                  action.id === "image" ? onOpenImageDialog() : onAction(action.id)
                }
              />
            ))}
            {groupIndex < primaryGroups.length - 1 ? (
              <span aria-hidden="true" className="rte-toolbar-separator" />
            ) : null}
          </div>
        ))}
      </div>
      {showTableTools && tableGroup ? (
        <div className="rte-toolbar-row rte-table-toolbar-row">
          {tableGroup.actions.map((action) => (
            <ToolbarButton
              key={action.id}
              icon={action.icon}
              label={action.label}
              showText
              disabled={!canRunAction(action.id)}
              isActive={Boolean(
                editorState?.[action.id as keyof typeof editorState],
              )}
              onClick={() => onAction(action.id)}
            />
          ))}
        </div>
      ) : null}
    </header>
  );
}
