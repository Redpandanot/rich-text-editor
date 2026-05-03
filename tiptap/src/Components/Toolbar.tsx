import { useEditorState, type Editor } from "@tiptap/react";
import { toolbarGroups } from "../config/toolbarGroups";
import { ToolbarButton } from "./ToolbarButton";
import type { ToolbarActionId } from "../types/editorTypes";

const Toolbar = ({
  editor,
  onAction,
  onOpenImageDialog,
}: {
  editor: Editor;
  onAction: (actionId: ToolbarActionId) => void;
  onOpenImageDialog: () => void;
}) => {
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
        inTable: selectedEditor?.isActive("table") ?? false,
      };
    },
  });

  const canRunAction = (actionId: ToolbarActionId) => {
    if (!editor) {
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
    <header
      className="border-b border-slate-300 bg-slate-50 p-2.5"
      aria-label="Editor toolbar"
    >
      <div className="flex flex-wrap items-center gap-2">
        {primaryGroups.map((group, groupIndex) => (
          <div className="flex items-center gap-1.5" key={group.id}>
            {group.actions.map((action) => (
              <ToolbarButton
                key={action.id}
                icon={action.icon}
                label={action.label}
                disabled={!editor || !canRunAction(action.id)}
                isActive={Boolean(
                  editorState?.[action.id as keyof typeof editorState],
                )}
                onClick={() =>
                  action.id === "image"
                    ? onOpenImageDialog()
                    : onAction(action.id)
                }
              />
            ))}
            {groupIndex < primaryGroups.length - 1 ? (
              <span
                aria-hidden="true"
                className="mx-0.5 hidden h-6 w-px bg-slate-300 sm:block"
              />
            ) : null}
          </div>
        ))}
      </div>
      {showTableTools && tableGroup ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2">
          {tableGroup.actions.map((action) => (
            <ToolbarButton
              key={action.id}
              icon={action.icon}
              label={action.label}
              showText
              disabled={!editor || !canRunAction(action.id)}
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
};

export default Toolbar;
