# Rich Text Editor Assignment

This repository contains a rich text editor built in two stages:

1. A complete standalone React application using Tiptap.
2. A Power Apps Component Framework version that ports the same core editor experience into PCF.

The React app was built first and includes the full document and image handling flow. The PCF version then adapts that editor into the Power Platform model, where content is stored through a Dataverse-bound field and the host form owns persistence.

## Project Structure

```text
tiptap/
  Standalone React rich text editor.

tiptapBackend/
  Express backend for the React app.

pcf/
  Power Apps Component Framework version of the editor.
```

## React App

The React app is the full-featured implementation of the assignment. It is built with React, Tiptap, Vite, Tailwind CSS, and an Express backend.

### Editor Features

The editor supports:

- headings and paragraphs
- bold, italic, underline, and strikethrough
- inline code and code blocks
- bullet and ordered lists
- blockquotes
- links
- horizontal rules
- table insertion
- table editing actions
- image insertion
- image resizing
- document save and load

The toolbar is split into logical groups for history, block formatting, inline marks, lists, inserts, and table actions. Table-specific actions appear when the cursor is inside a table.

### React App Data Flow

The React app has its own backend, so it can manage documents explicitly:

```text
React editor
  -> getHTML() and getJSON()
  -> Express API
  -> local JSON document store
```

Documents are saved with both HTML and Tiptap JSON. HTML is useful for rendering and inspection, while JSON preserves the structured editor document.

### React App Image Handling

The React app includes the more complete image workflow.

When a user inserts an image:

1. The editor creates or reuses a draft session.
2. The image file is uploaded to the Express backend.
3. The backend calculates a SHA-256 hash for the image.
4. If an image with the same hash already exists, the backend reuses it instead of storing a duplicate.
5. If it is new, the backend stores it under `server-data/uploads`.
6. The backend returns a URL for the uploaded image.
7. The editor inserts an `<img>` tag using that URL.

This means the React app stores image references like:

```html
<img src="http://localhost:5174/uploads/image-hash.jpg" data-image-id="..." />
```

It does not store image bytes directly inside the editor HTML. That keeps saved document content smaller and avoids the size problems that come with base64 images.

### Draft Image Cleanup

The backend tracks draft images separately from saved document images.

This matters because a user may upload an image and then leave without saving the document. In that case, the uploaded image should not stay forever.

The backend handles this by:

- creating draft sessions
- associating uploaded images with draft IDs
- resolving which images are referenced when a document is saved
- promoting referenced images to saved document images
- cleaning up expired drafts and unused draft images

This gives the React version a realistic MVP backend for rich text image storage: upload, dedupe, reference tracking, and cleanup.

## PCF Version

After the React editor was working, the same core editor experience was ported into Power Apps Component Framework.

The PCF version reuses the same main ideas:

- React-based UI
- Tiptap editor
- formatting toolbar
- table support
- image insertion
- image resizing
- scoped editor styles

However, PCF changes how persistence works. A PCF field control does not behave like a standalone web app. It lives inside a Power Apps form and reads/writes through bound properties.

### PCF Data Flow

The PCF control stores HTML in a Dataverse multiline text column:

```text
Dataverse multiline text field
  -> context.parameters.content.raw
  -> React/Tiptap editor
  -> notifyOutputChanged()
  -> getOutputs()
  -> Power Apps form save
  -> Dataverse multiline text field
```

Unlike the React app, the PCF version does not need its own save and load buttons. The model-driven app form owns saving.

This is the correct shape for an MVP PCF field control because the editor behaves like a replacement UI for a Dataverse column.

### What Was Adapted for PCF

The React app had assumptions that do not apply inside PCF, so those pieces were changed:

- page-level layout was removed
- URL query parameter document loading was removed
- custom save/load buttons were removed
- Express API calls were removed from the PCF control
- Tailwind-heavy styles were converted into PCF-local CSS
- the editor was wrapped in the PCF lifecycle methods: `init`, `updateView`, `getOutputs`, and `destroy`

The result is a component that can run inside the PCF test harness and can be bound to a Dataverse multiline text field in a model-driven app.

## PCF Image Limitation

Image handling is the main area where the PCF version is intentionally simpler than the React version.

In the React app, image storage is URL-based:

```text
image file -> Express backend -> uploaded file URL -> editor HTML
```

In the current PCF version, image insertion uses base64:

```text
image file -> FileReader data URL -> editor HTML
```

Example:

```html
<img src="data:image/png;base64,..." alt="example.png" />
```

This makes the PCF version easy to test without setting up Azure Blob Storage, SharePoint, Dataverse file columns, custom connectors, or another hosted backend.

The tradeoff is that base64 increases the size of the HTML stored in the Dataverse column. For a production PCF control, I would not keep this approach. I would move image binaries to external storage and store only URLs in the editor HTML, matching the React app more closely.

The recommended production direction would be:

```text
PCF editor
  -> upload image to Azure Blob or SharePoint
  -> receive stable image URL
  -> insert URL into Tiptap HTML
  -> save small HTML string to Dataverse
```

That would preserve the best part of the React image flow while fitting better into Power Platform deployment and security.

## Running the Projects

### React App

```powershell
cd tiptap
npm install
npm run dev
```

### Express Backend

```powershell
cd tiptapBackend
npm install
npm run dev
```

The React app expects the backend at:

```text
http://localhost:5174
```

### PCF Control

```powershell
cd pcf
npm install
npm run build
npm run start
```

The PCF harness is useful for local component testing. Real Dataverse persistence needs a Power Platform environment with the control bound to a multiline text field.

More deployment notes are available in:

```text
pcf/DEPLOYMENT.md
```

## What I Would Do With More Time

- Replace PCF base64 images with Azure Blob or SharePoint URL-based image storage.
- Add hash-based dedupe and draft cleanup to the PCF image flow.
- Package the PCF control as a managed Power Platform solution.
- Add automated tests for editor commands, table behavior, and image insertion.
- Create a shared image upload service that both the React app and PCF control can use.

