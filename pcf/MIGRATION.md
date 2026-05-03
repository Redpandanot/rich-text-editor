# Tiptap React Editor to PCF Migration

This folder contains the Power Apps Component Framework version of the existing React/Tiptap editor. The MVP keeps the editor experience, removes the Express backend, and stores the editor HTML directly in a Dataverse multiline text field.

## What PCF Is

Power Apps Component Framework lets you replace a standard field UI with custom TypeScript, CSS, and React code. In this MVP, the PCF control replaces a Dataverse multiline text field with a richer Tiptap editor.

The Dataverse column still owns persistence. The PCF control owns only the editing experience.

## What Changed

The original app was a Vite React application with an Express backend. It saved documents through API endpoints, created draft sessions, and uploaded images into a local server folder.

The PCF MVP changes that model:

- The editor is rendered inside `richTextEditor/index.ts` using React.
- The bound Dataverse property is named `content`.
- The editor loads from `context.parameters.content.raw`.
- Editor updates are stored in memory as HTML and reported with `notifyOutputChanged()`.
- `getOutputs()` returns the latest HTML to Power Apps.
- Power Apps saves that HTML when the model-driven form is saved.

The Express API code is intentionally not ported:

- `axiosInstance` is not needed.
- `editorApi` is not needed.
- draft session creation is not needed.
- document ID save/load UI is not needed.
- backend image upload and image tracking are deferred.

## Why Dataverse Replaces Express for the MVP

In a model-driven app, a PCF field control can bind directly to a Dataverse column. That means the MVP does not need a custom API just to load and save the current editor value.

The simpler data flow is:

```text
Dataverse multiline text column
  -> PCF context.parameters.content.raw
  -> React Tiptap editor value
  -> editor onChange HTML
  -> notifyOutputChanged()
  -> getOutputs().content
  -> model-driven form save
  -> Dataverse multiline text column
```

This keeps the first version small, testable, and easier to deploy.

## PCF Lifecycle in This Control

`init`

Creates the React root, reads the initial Dataverse value, and renders the editor for the first time.

`updateView`

Runs whenever Power Apps gives the control new context, such as a changed field value, disabled state, width, or height. The control updates the React props from that context.

`getOutputs`

Returns the latest HTML value to Power Apps. Power Apps calls this after `notifyOutputChanged()`.

`destroy`

Unmounts the React root when Power Apps removes the control from the page.

## Editor Behavior

The port keeps the reusable Tiptap behavior:

- headings
- paragraph
- bold, italic, underline, strikethrough
- inline code and code blocks
- bullet and ordered lists
- blockquotes
- horizontal rule
- links
- tables and table editing tools
- rendering existing image URLs in saved HTML

Image insertion is base64-based for this temporary MVP. The user chooses an image file, and the editor stores a data URL directly in the saved HTML:

```html
<img src="data:image/png;base64,..." alt="Example" />
```

This is useful for local/PCF testing because it does not require Express, Azure Blob, SharePoint, or Dataverse image storage. It is not the final storage model for production because image bytes increase the size of the Dataverse rich text column. Images can also be resized in the editor; the selected width is persisted as a normal `width` attribute on the image.

## Why File Upload Is Deferred

The React app uploaded image files to Express and served them from `/uploads`. PCF controls run inside Power Apps and cannot use that local server storage model.

A later version should choose a real storage strategy, such as:

- Dataverse file/image columns through `context.webAPI`
- SharePoint or Azure Blob through a custom connector
- a dedicated backend service

Using Dataverse Web API or an external image backend would require extra manifest and deployment configuration. The current MVP intentionally supports inline base64 insertion only so the editor behavior can be tested end to end without backend storage.

## Important Files

- `richTextEditor/ControlManifest.Input.xml`: declares the PCF control, bound `content` property, and CSS resource.
- `richTextEditor/index.ts`: PCF lifecycle adapter between Power Apps and React.
- `richTextEditor/RichTextEditorControl.tsx`: React/Tiptap editor component.
- `richTextEditor/components`: toolbar and button components.
- `richTextEditor/hooks/useEditorCommands.ts`: editor command handling.
- `richTextEditor/config/toolbarGroups.ts`: toolbar button groups.
- `richTextEditor/css/richTextEditor.css`: PCF-local editor styles.

## Build and Test

Install dependencies after the migration:

```powershell
npm install
```

Build the PCF control:

```powershell
npm run build
```

Run the PCF test harness:

```powershell
npm run start
```

In a model-driven app, bind the control to a multiline text column. Open a record, edit rich text, save the form, and reopen the record to confirm the HTML is restored.

## Later Enhancements

- Add Dataverse image/file upload support.
- Add a custom link dialog instead of the browser prompt.
- Add configurable toolbar options through manifest properties.
- Add optional JSON storage if a future use case needs Tiptap document JSON instead of HTML.
