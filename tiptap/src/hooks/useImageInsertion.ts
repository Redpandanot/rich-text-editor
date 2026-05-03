import { useCallback, useState } from "react";
import type { Editor } from "@tiptap/react";
import { uploadImage } from "../api/editorApi";

type ImageUploadState = "idle" | "uploading" | "uploaded" | "failed";

export function useImageInsertion(
  editor: Editor | null,
  ensureDraftSession: () => Promise<string | null>,
  onImageUploaded?: () => Promise<void>,
) {
  const [error, setError] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<ImageUploadState>("idle");

  const insertImageFile = useCallback(
    async (file: File, alt?: string, title?: string) => {
      if (!editor) {
        setError("Editor is still loading.");
        return false;
      }

      setUploadState("uploading");
      setError(null);
      try {
        const draftId = await ensureDraftSession();

        if (!draftId) {
          throw new Error("Draft session is unavailable.");
        }

        const uploadedImage = await uploadImage(file, draftId);
        editor
          .chain()
          .focus()
          .insertContent({
            type: "image",
            attrs: {
              src: uploadedImage.url,
              alt: alt || file.name,
              title,
              imageId: uploadedImage.imageId,
            },
          })
          .run();

        if (onImageUploaded) {
          await onImageUploaded();
        }

        setUploadState("uploaded");
        return true;
      } catch (uploadError) {
        setError(
          uploadError instanceof Error
            ? uploadError.message
            : "Image upload failed.",
        );
        setUploadState("failed");
        return false;
      }
    },
    [editor, ensureDraftSession, onImageUploaded],
  );

  return {
    error,
    uploadState,
    insertImageFile,
  };
}
