import { useState } from "react";
import { IconButton } from "./IconButton";
import { X } from "lucide-react";

type ImageInsertDialogProps = {
  isOpen: boolean;
  error: string | null;
  isUploading: boolean;
  onClose: () => void;
  onInsert: (file: File, alt?: string, title?: string) => Promise<boolean>;
};

export function ImageInsertDialog({
  isOpen,
  error,
  isUploading,
  onClose,
  onInsert,
}: ImageInsertDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [title, setTitle] = useState("");

  if (!isOpen) {
    return null;
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFile(event.target.files?.[0] ?? null);
  };

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!file || isUploading) {
      return;
    }

    const inserted = await onInsert(file, alt, title);

    if (inserted) {
      setFile(null);
      setAlt("");
      setTitle("");
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-60 flex items-end justify-center bg-slate-900/55 p-2 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl rounded-b-xl border border-slate-200 bg-white shadow-[0_28px_70px_rgba(15,23,42,0.26)] sm:max-h-[calc(100vh-32px)] sm:w-[min(560px,100%)] sm:rounded-2xl"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
          <h2
            id="dialog-title"
            className="m-0 text-[1.05rem] font-semibold text-slate-900"
          >
            Insert image
          </h2>
          <IconButton
            icon={<X size={17} />}
            label="Close dialog"
            onClick={onClose}
          />
        </header>
        <form
          className="grid gap-3.5 px-4 py-4 sm:px-5"
          onSubmit={handleSubmit}
        >
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Image file
            <input
              className="w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-900 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Alt text
            <input
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Title
            <input
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          {error ? (
            <p className="m-0 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">
              {error}
            </p>
          ) : null}
          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              className="rounded-xl bg-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-300 disabled:cursor-not-allowed disabled:opacity-60"
              onClick={onClose}
              disabled={isUploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!file || isUploading}
            >
              {isUploading ? "Uploading..." : "Insert image"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
