import cors from "cors";
import express, { type Request, type Response } from "express";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");
const dataRoot = path.join(projectRoot, "server-data");
const uploadRoot = path.join(dataRoot, "uploads");
const dbRoot = path.join(dataRoot, "db");
const imagesPath = path.join(dbRoot, "images.json");
const documentsPath = path.join(dbRoot, "documents.json");
const draftsPath = path.join(dbRoot, "drafts.json");

const port = Number(process.env.PORT ?? 5174);
const draftTtlMs = 24 * 60 * 60 * 1000;
const maxImageSize = 10 * 1024 * 1024;
const supportedImagePattern = /^image\/(png|jpe?g|gif|webp|svg\+xml)$/;

type ImageRecord = {
  id: string;
  hash: string;
  storedName: string;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
  draftIds: string[];
  savedDocumentIds: string[];
};

type DocumentRecord = {
  id: string;
  draftId: string | null;
  contentJson: unknown;
  contentHtml: string;
  imageIds: string[];
  createdAt: string;
  updatedAt: string;
};

type DraftRecord = {
  id: string;
  createdAt: string;
  expiresAt: string;
  imageIds: string[];
};

type UploadResponse = {
  imageId: string;
  url: string;
  hash: string;
  reused: boolean;
  fileName: string;
  mimeType: string;
  size: number;
};

type SaveDocumentBody = {
  documentId?: string;
  draftId?: string;
  contentJson?: unknown;
  contentHtml?: string;
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: maxImageSize,
    files: 1,
  },
});

async function ensureStorage() {
  await mkdir(uploadRoot, { recursive: true });
  await mkdir(dbRoot, { recursive: true });
  await ensureJsonFile<ImageRecord[]>(imagesPath, []);
  await ensureJsonFile<DocumentRecord[]>(documentsPath, []);
  await ensureJsonFile<DraftRecord[]>(draftsPath, []);
}

async function ensureJsonFile<T>(filePath: string, fallback: T) {
  try {
    await readJson<T>(filePath);
  } catch {
    await writeJson(filePath, fallback);
  }
}

async function readJson<T>(filePath: string): Promise<T> {
  const raw = await readFile(filePath, "utf8");
  return JSON.parse(raw) as T;
}

async function writeJson<T>(filePath: string, value: T) {
  const tempPath = `${filePath}.${randomUUID()}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(tempPath, filePath);
}

function nowIso() {
  return new Date().toISOString();
}

function createDraftRecord(): DraftRecord {
  const createdAt = Date.now();

  return {
    id: randomUUID(),
    createdAt: new Date(createdAt).toISOString(),
    expiresAt: new Date(createdAt + draftTtlMs).toISOString(),
    imageIds: [],
  };
}

function getExtension(file: Express.Multer.File) {
  const originalExt = path.extname(file.originalname).toLowerCase();

  if (originalExt && /^[a-z0-9.+-]+$/.test(originalExt.slice(1))) {
    return originalExt;
  }

  switch (file.mimetype) {
    case "image/png":
      return ".png";
    case "image/jpeg":
    case "image/jpg":
      return ".jpg";
    case "image/gif":
      return ".gif";
    case "image/webp":
      return ".webp";
    case "image/svg+xml":
      return ".svg";
    default:
      return "";
  }
}

function unique(values: string[]) {
  return [...new Set(values)];
}

function getImagePublicUrl(request: Request, storedName: string) {
  return `${request.protocol}://${request.get("host")}/uploads/${storedName}`;
}

async function loadStore() {
  const [images, documents, drafts] = await Promise.all([
    readJson<ImageRecord[]>(imagesPath),
    readJson<DocumentRecord[]>(documentsPath),
    readJson<DraftRecord[]>(draftsPath),
  ]);

  return { images, documents, drafts };
}

async function saveStore({
  images,
  documents,
  drafts,
}: {
  images: ImageRecord[];
  documents: DocumentRecord[];
  drafts: DraftRecord[];
}) {
  await Promise.all([
    writeJson(imagesPath, images),
    writeJson(documentsPath, documents),
    writeJson(draftsPath, drafts),
  ]);
}

function collectImageIdsFromJson(value: unknown, ids = new Set<string>()) {
  if (!value || typeof value !== "object") {
    return ids;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectImageIdsFromJson(item, ids));
    return ids;
  }

  const record = value as Record<string, unknown>;
  const attrs = record.attrs;

  if (attrs && typeof attrs === "object") {
    const imageId = (attrs as Record<string, unknown>).imageId;

    if (typeof imageId === "string" && imageId) {
      ids.add(imageId);
    }
  }

  Object.values(record).forEach((item) => collectImageIdsFromJson(item, ids));
  return ids;
}

function collectImageIdsFromHtml(html: string) {
  const ids = new Set<string>();
  const imageIdPattern = /data-image-id=["']([^"']+)["']/g;
  let match: RegExpExecArray | null;

  while ((match = imageIdPattern.exec(html))) {
    ids.add(match[1]);
  }

  return ids;
}

function resolveImageIds(
  contentJson: unknown,
  contentHtml: string,
  images: ImageRecord[],
) {
  const ids = new Set<string>([
    ...collectImageIdsFromJson(contentJson),
    ...collectImageIdsFromHtml(contentHtml),
  ]);

  for (const image of images) {
    if (contentHtml.includes(image.url)) {
      ids.add(image.id);
    }
  }

  return [...ids].filter((id) => images.some((image) => image.id === id));
}

async function cleanupExpiredDrafts() {
  const { images, documents, drafts } = await loadStore();
  const now = Date.now();
  const expiredDraftIds = new Set(
    drafts
      .filter((draft) => Date.parse(draft.expiresAt) <= now)
      .map((draft) => draft.id),
  );

  if (expiredDraftIds.size === 0) {
    return { deletedDrafts: 0, deletedImages: 0 };
  }

  const activeDrafts = drafts.filter((draft) => !expiredDraftIds.has(draft.id));
  const documentImageIds = new Set(
    documents.flatMap((document) => document.imageIds),
  );
  const keptImages: ImageRecord[] = [];
  const deletedImages: ImageRecord[] = [];

  for (const image of images) {
    const draftIds = image.draftIds.filter(
      (draftId) => !expiredDraftIds.has(draftId),
    );
    const savedDocumentIds = image.savedDocumentIds.filter((documentId) =>
      documents.some((document) => document.id === documentId),
    );
    const isSaved =
      savedDocumentIds.length > 0 || documentImageIds.has(image.id);

    if (!isSaved && draftIds.length === 0) {
      deletedImages.push(image);
    } else {
      keptImages.push({ ...image, draftIds, savedDocumentIds });
    }
  }

  await Promise.all(
    deletedImages.map((image) =>
      rm(path.join(uploadRoot, image.storedName), { force: true }).catch(
        () => undefined,
      ),
    ),
  );
  await saveStore({ images: keptImages, documents, drafts: activeDrafts });

  return {
    deletedDrafts: expiredDraftIds.size,
    deletedImages: deletedImages.length,
  };
}

function sendBadRequest(response: Response, message: string) {
  response.status(400).json({ error: message });
}

await ensureStorage();
await cleanupExpiredDrafts();

const app = express();

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use("/uploads", express.static(uploadRoot));

app.post(
  "/api/draft-sessions",
  async (_request: Request, response: Response) => {
    const store = await loadStore();
    const draft = createDraftRecord();
    store.drafts.push(draft);
    await saveStore(store);

    response.status(201).json({
      draftId: draft.id,
      expiresAt: draft.expiresAt,
    });
  },
);

app.post(
  "/api/images",
  upload.single("file"),
  async (request: Request, response: Response) => {
    const file = request.file;
    const draftId = String(request.body.draftId ?? "");

    if (!file) {
      sendBadRequest(response, "Image file is required.");
      return;
    }

    if (!draftId) {
      sendBadRequest(response, "draftId is required.");
      return;
    }

    if (!supportedImagePattern.test(file.mimetype)) {
      sendBadRequest(response, "Choose a PNG, JPG, GIF, WebP, or SVG image.");
      return;
    }

    const store = await loadStore();
    const draft = store.drafts.find((item) => item.id === draftId);

    if (!draft) {
      sendBadRequest(response, "Draft session was not found.");
      return;
    }

    const hash = createHash("sha256").update(file.buffer).digest("hex");
    let image = store.images.find((item) => item.hash === hash);
    const reused = Boolean(image);

    if (!image) {
      const storedName = `${hash}${getExtension(file)}`;
      await writeFile(path.join(uploadRoot, storedName), file.buffer);

      image = {
        id: randomUUID(),
        hash,
        storedName,
        fileName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: getImagePublicUrl(request, storedName),
        createdAt: nowIso(),
        draftIds: [],
        savedDocumentIds: [],
      };
      store.images.push(image);
    }

    image.draftIds = unique([...image.draftIds, draft.id]);
    draft.imageIds = unique([...draft.imageIds, image.id]);
    await saveStore(store);

    const payload: UploadResponse = {
      imageId: image.id,
      url: image.url,
      hash: image.hash,
      reused,
      fileName: image.fileName,
      mimeType: image.mimeType,
      size: image.size,
    };

    response.status(reused ? 200 : 201).json(payload);
  },
);

app.post(
  "/api/documents",
  async (
    request: Request<object, object, SaveDocumentBody>,
    response: Response,
  ) => {
    const {
      documentId,
      draftId = null,
      contentJson = null,
      contentHtml = "",
    } = request.body;

    if (!contentJson || typeof contentHtml !== "string") {
      sendBadRequest(response, "contentJson and contentHtml are required.");
      return;
    }

    const store = await loadStore();
    const id = documentId || randomUUID();
    const existingDocument = store.documents.find(
      (document) => document.id === id,
    );
    const imageIds = resolveImageIds(contentJson, contentHtml, store.images);
    const savedAt = nowIso();

    for (const image of store.images) {
      image.savedDocumentIds = image.savedDocumentIds.filter(
        (savedDocumentId) => savedDocumentId !== id,
      );
    }

    for (const image of store.images) {
      if (imageIds.includes(image.id)) {
        image.savedDocumentIds = unique([...image.savedDocumentIds, id]);
      }
    }

    if (existingDocument) {
      existingDocument.draftId = draftId;
      existingDocument.contentJson = contentJson;
      existingDocument.contentHtml = contentHtml;
      existingDocument.imageIds = imageIds;
      existingDocument.updatedAt = savedAt;
    } else {
      store.documents.push({
        id,
        draftId,
        contentJson,
        contentHtml,
        imageIds,
        createdAt: savedAt,
        updatedAt: savedAt,
      });
    }

    const savedDraft = draftId
      ? store.drafts.find((draft) => draft.id === draftId)
      : null;
    store.drafts = draftId
      ? store.drafts.filter((draft) => draft.id !== draftId)
      : store.drafts;

    if (savedDraft) {
      for (const image of store.images) {
        image.draftIds = image.draftIds.filter(
          (imageDraftId) => imageDraftId !== savedDraft.id,
        );
      }
    }

    await saveStore(store);

    response.json({ documentId: id, savedAt });
  },
);

app.get(
  "/api/documents/:documentId",
  async (request: Request, response: Response) => {
    const store = await loadStore();
    const document = store.documents.find(
      (item) => item.id === request.params.documentId,
    );

    if (!document) {
      response.status(404).json({ error: "Document was not found." });
      return;
    }

    response.json(document);
  },
);

app.post("/api/cleanup", async (_request: Request, response: Response) => {
  response.json(await cleanupExpiredDrafts());
});

app.use(
  (
    error: unknown,
    _request: Request,
    response: Response,
    _next: express.NextFunction,
  ) => {
    if (
      error instanceof multer.MulterError &&
      error.code === "LIMIT_FILE_SIZE"
    ) {
      response.status(400).json({ error: "Image must be 10 MB or smaller." });
      return;
    }

    console.error(error);
    response.status(500).json({ error: "Unexpected server error." });
  },
);

setInterval(
  () => {
    cleanupExpiredDrafts().catch((error: unknown) => console.error(error));
  },
  60 * 60 * 1000,
).unref();

app.listen(port, () => {
  console.log(
    `Rich text editor backend listening on http://localhost:${port} ...`,
  );
});
