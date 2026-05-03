import * as React from "react";
import { useState } from "react";
import { X } from "lucide-react";

import { IconButton } from "./IconButton";
import type { InsertImagePayload } from "../types/editorTypes";

interface ImageInsertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (payload: InsertImagePayload) => boolean;
}

const maxImageSize = 10 * 1024 * 1024;
const supportedImagePattern = /^image\/(png|jpe?g|gif|webp|svg\+xml)$/;

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
        return;
      }

      reject(new Error("Could not read image file."));
    };

    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

export function ImageInsertDialog({
  isOpen,
  onClose,
  onInsert,
}: ImageInsertDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [title, setTitle] = useState("");
  const [isReading, setIsReading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0] ?? null;
    setFile(selectedFile);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!file) {
      setError("Choose an image file.");
      return;
    }

    if (!supportedImagePattern.test(file.type)) {
      setError("Choose a PNG, JPG, GIF, WebP, or SVG image.");
      return;
    }

    if (file.size > maxImageSize) {
      setError("Image must be 10 MB or smaller.");
      return;
    }

    setIsReading(true);
    setError(null);

    try {
      const inserted = onInsert({
        src: await readFileAsDataUrl(file),
        alt: alt.trim() || file.name,
        title: title.trim() || undefined,
      });

      if (inserted) {
        setFile(null);
        setAlt("");
        setTitle("");
        setError(null);
        onClose();
      }
    } catch (readError) {
      setError(
        readError instanceof Error ? readError.message : "Could not read image file.",
      );
    } finally {
      setIsReading(false);
    }
  };

  const handleClose = () => {
    if (!isReading) {
      setFile(null);
      setAlt("");
      setTitle("");
      setError(null);
      onClose();
    }
  };

  return (
    <div
      className="rte-dialog-backdrop"
      role="presentation"
      onMouseDown={handleClose}
    >
      <section
        aria-modal="true"
        aria-labelledby="rte-image-dialog-title"
        className="rte-dialog"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="rte-dialog-header">
          <h2 id="rte-image-dialog-title" className="rte-dialog-title">
            Insert image
          </h2>
          <IconButton
            icon={<X size={17} />}
            label="Close dialog"
            onClick={handleClose}
          />
        </header>
        <form className="rte-dialog-form" onSubmit={handleSubmit}>
          <label className="rte-field">
            Image file
            <input
              className="rte-file-input"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif,image/webp,image/svg+xml"
              onChange={handleFileChange}
              disabled={isReading}
            />
          </label>
          <label className="rte-field">
            Alt text
            <input
              className="rte-input"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              disabled={isReading}
            />
          </label>
          <label className="rte-field">
            Title
            <input
              className="rte-input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={isReading}
            />
          </label>
          {error ? <p className="rte-error">{error}</p> : null}
          <div className="rte-dialog-actions">
            <button
              className="rte-secondary-button"
              type="button"
              onClick={handleClose}
              disabled={isReading}
            >
              Cancel
            </button>
            <button className="rte-primary-button" type="submit" disabled={isReading}>
              {isReading ? "Reading..." : "Insert image"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
