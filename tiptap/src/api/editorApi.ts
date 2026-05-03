import { axiosInstance } from "./axiosInstance";

type DraftSessionResponse = {
  draftId: string;
  expiresAt: string;
};

type UploadImageResponse = {
  imageId: string;
  url: string;
  hash: string;
  reused: boolean;
  fileName: string;
  mimeType: string;
  size: number;
};

type SaveDocumentPayload = {
  documentId?: string;
  draftId?: string;
  contentJson: unknown;
  contentHtml: string;
};

type SaveDocumentResponse = {
  documentId: string;
  savedAt: string;
};

export type DocumentResponse = {
  id: string;
  draftId: string | null;
  contentJson: unknown;
  contentHtml: string;
  imageIds: string[];
  createdAt: string;
  updatedAt: string;
};

export async function createDraftSession() {
  const response = await axiosInstance.post<DraftSessionResponse>(
    "/api/draft-sessions",
  );
  return response.data;
}

export async function uploadImage(file: File, draftId: string) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("draftId", draftId);

  const response = await axiosInstance.post<UploadImageResponse>(
    "/api/images",
    formData,
  );
  return response.data;
}

export async function saveDocument(payload: SaveDocumentPayload) {
  const response = await axiosInstance.post<SaveDocumentResponse>(
    "/api/documents",
    payload,
  );
  return response.data;
}

export async function getDocument(documentId: string) {
  const response = await axiosInstance.get<DocumentResponse>(
    `/api/documents/${documentId}`,
  );
  return response.data;
}
