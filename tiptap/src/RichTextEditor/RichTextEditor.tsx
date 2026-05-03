import { useEditor, EditorContent } from "@tiptap/react";
// import type { JSONContent } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import Toolbar from "../Components/Toolbar";
import { initialEditorContent } from "./demoContent";
import { useEditorCommands } from "../hooks/useEditorCommands";
import { useEffect, useMemo, useState } from "react";
import { useImageInsertion } from "../hooks/useImageInsertion";
import { ImageInsertDialog } from "../Components/ImageInsertDialog";
import { ResizableImage } from "../extensions/ResizableImage";
import { useDraftSession } from "../hooks/useDraftSession";
import { getDocument, saveDocument } from "../api/editorApi";

// function asJsonContent(value: unknown): JSONContent | null {
//   if (!value || typeof value !== "object") {
//     return null;
//   }

//   return value as JSONContent;
// }

const RichTextEditor = () => {
  const editorExtensions = [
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
        class: "my-4 w-full border-collapse rounded-md border border-slate-300",
      },
    }),
    TableRow,
    TableHeader.configure({
      HTMLAttributes: {
        class:
          "border border-slate-300 bg-slate-100 px-3 py-2 text-left font-semibold",
      },
    }),
    TableCell.configure({
      HTMLAttributes: {
        class: "border border-slate-300 px-3 py-2",
      },
    }),
  ];
  const editor = useEditor({
    extensions: editorExtensions,
    content: initialEditorContent,
    editorProps: {
      attributes: {
        class:
          "mx-auto min-h-[520px] w-full max-w-[920px] rounded-md border border-slate-300 bg-white px-[18px] py-6 text-base leading-[1.62] text-slate-800 shadow-[0_10px_32px_rgba(15,23,42,0.08)] outline-none md:min-h-[620px] md:rounded-lg md:px-[46px] md:py-11 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:my-[0.8em] [&_h1]:mb-[0.55em] [&_h1]:mt-[1.2em] [&_h1]:text-[2rem] [&_h1]:font-bold [&_h1]:leading-[1.2] [&_h2]:mb-[0.55em] [&_h2]:mt-[1.2em] [&_h2]:text-[1.625rem] [&_h2]:font-bold [&_h2]:leading-[1.2] [&_h3]:mb-[0.55em] [&_h3]:mt-[1.2em] [&_h3]:text-[1.3rem] [&_h3]:font-bold [&_h3]:leading-[1.2] [&_ul]:my-[0.8em] [&_ul]:pl-[1.4em] [&_ol]:my-[0.8em] [&_ol]:pl-[1.4em] [&_li+li]:mt-[0.2em] [&_blockquote]:my-[1.2em] [&_blockquote]:border-l-4 [&_blockquote]:border-blue-600 [&_blockquote]:py-[0.25em] [&_blockquote]:pl-4 [&_blockquote]:text-slate-500 [&_hr]:my-6 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-slate-300 [&_a]:text-blue-600 [&_a]:underline-offset-2 [&_a]:[text-decoration-thickness:1.25px] [&_code]:rounded-[5px] [&_code]:bg-indigo-50 [&_code]:px-[0.36em] [&_code]:py-[0.15em] [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-indigo-800 [&_pre]:my-[1.2em] [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-900 [&_pre]:px-4 [&_pre]:py-[14px] [&_pre]:font-mono [&_pre]:text-[0.9em] [&_pre]:leading-[1.55] [&_pre]:text-slate-50 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit [&_img]:my-[0.95em] [&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-md",
      },
    },
  });

  const commands = useEditorCommands(editor);
  const [isImageDialogOpen, setIsImageDialogOpen] = useState(false);
  const [documentId, setDocumentId] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const draftSession = useDraftSession();

  const initialDocumentId = useMemo(
    () =>
      new URLSearchParams(window.location.search).get("documentId")?.trim() ??
      "",
    [],
  );

  useEffect(() => {
    if (!initialDocumentId || !editor) {
      return;
    }

    let mounted = true;

    const loadInitialDocument = async () => {
      setIsLoading(true);
      setStatusMessage(null);

      try {
        const document = await getDocument(initialDocumentId);

        if (!mounted) {
          return;
        }

        const contentJson = document.contentJson;

        if (contentJson) {
          editor.commands.setContent(contentJson, { emitUpdate: false });
        } else {
          editor.commands.setContent(document.contentHtml, {
            emitUpdate: false,
          });
        }
        setDocumentId(document.id);
        setStatusMessage(`Loaded document ${document.id}`);
      } catch (error) {
        if (!mounted) {
          return;
        }

        setStatusMessage(
          error instanceof Error ? error.message : "Could not load document.",
        );
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialDocument();

    return () => {
      mounted = false;
    };
  }, [editor, initialDocumentId]);

  const saveEditorDocument = async (silent = false) => {
    if (!editor) {
      if (!silent) {
        setStatusMessage("Editor is still loading.");
      }
      return;
    }

    setIsSaving(true);
    if (!silent) {
      setStatusMessage(null);
    }

    try {
      const saved = await saveDocument({
        documentId: documentId || undefined,
        draftId: draftSession.draftId ?? undefined,
        contentHtml: editor.getHTML(),
        contentJson: editor.getJSON(),
      });

      setDocumentId(saved.documentId);
      if (!silent) {
        setStatusMessage(`Saved document ${saved.documentId}`);
      }
    } catch (error) {
      if (!silent) {
        setStatusMessage(
          error instanceof Error ? error.message : "Could not save document.",
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const imageInsertion = useImageInsertion(
    editor,
    draftSession.ensureDraftSession,
    async () => {
      await saveEditorDocument(true);
    },
  );
  const imageError = imageInsertion.error ?? draftSession.error;

  const handleSave = async () => {
    await saveEditorDocument(false);
  };

  const handleLoad = async () => {
    if (!editor) {
      setStatusMessage("Editor is still loading.");
      return;
    }

    const id = documentId.trim();

    if (!id) {
      setStatusMessage("Enter a document ID to load.");
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);

    try {
      const document = await getDocument(id);
      const contentJson = document.contentJson;

      if (contentJson) {
        editor.commands.setContent(contentJson, { emitUpdate: false });
      } else {
        editor.commands.setContent(document.contentHtml, { emitUpdate: false });
      }
      setDocumentId(document.id);
      setStatusMessage(`Loaded document ${document.id}`);
    } catch (error) {
      setStatusMessage(
        error instanceof Error ? error.message : "Could not load document.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section
      className="flex min-h-[calc(100vh-40px)] flex-col overflow-hidden rounded-[10px] border border-slate-300 bg-white shadow-[0_14px_36px_rgba(15,23,42,0.1)] md:min-h-[calc(100vh-56px)]"
      aria-label="Rich text editor"
    >
      <Toolbar
        editor={editor}
        onAction={commands.runAction}
        onOpenImageDialog={() => setIsImageDialogOpen(true)}
      />
      <EditorContent
        editor={editor}
        className="flex-1 overflow-x-auto overflow-y-auto bg-[linear-gradient(#edf2f7_1px,transparent_1px),linear-gradient(90deg,#edf2f7_1px,transparent_1px)] bg-size-[22px_22px] bg-[#f7f9fc] p-3 md:px-4.5 md:py-6.5"
      />
      <ImageInsertDialog
        isOpen={isImageDialogOpen}
        error={imageError}
        isUploading={imageInsertion.uploadState === "uploading"}
        onClose={() => setIsImageDialogOpen(false)}
        onInsert={imageInsertion.insertImageFile}
      />
      <div className="flex justify-center gap-4 p-4">
        <input
          className="w-70 rounded border border-slate-300 px-3 py-2 text-sm"
          placeholder="Document ID"
          value={documentId}
          onChange={(event) => setDocumentId(event.target.value)}
        />
        <button
          className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded w-32 disabled:bg-emerald-300"
          disabled={!editor || isSaving}
          onClick={handleSave}
        >
          {isSaving ? "Saving..." : "Save Doc"}
        </button>
        <button
          className="bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded w-32 disabled:bg-indigo-300"
          disabled={!editor || isLoading}
          onClick={handleLoad}
        >
          {isLoading ? "Loading..." : "Load Doc"}
        </button>
        <button
          className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded w-32"
          onClick={() => console.log(editor.getHTML())}
        >
          Log HTML
        </button>
        <button
          className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded w-32"
          onClick={() => console.log(editor.getJSON())}
        >
          Log JSON
        </button>
      </div>
      {statusMessage ? (
        <p className="px-4 pb-4 text-center text-sm text-slate-700">
          {statusMessage}
        </p>
      ) : null}
    </section>
  );
};

export default RichTextEditor;
