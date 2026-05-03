import * as React from "react";
import { useCallback, useRef, useState } from "react";
import Image from "@tiptap/extension-image";
import { NodeViewWrapper, ReactNodeViewRenderer } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";

const MIN_IMAGE_WIDTH = 120;

function ResizableImageComponent({
  node,
  updateAttributes,
  selected,
}: NodeViewProps) {
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const [dragging, setDragging] = useState(false);

  const width = Number(node.attrs.width) || undefined;

  const handleMouseDown = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();

      const imageElement = (
        event.currentTarget.parentElement?.querySelector("img") ?? null
      ) as HTMLImageElement | null;

      startXRef.current = event.clientX;
      startWidthRef.current = imageElement?.getBoundingClientRect().width ?? 0;
      setDragging(true);

      const onMouseMove = (moveEvent: MouseEvent) => {
        const delta = moveEvent.clientX - startXRef.current;
        const nextWidth = Math.max(MIN_IMAGE_WIDTH, startWidthRef.current + delta);
        updateAttributes({ width: Math.round(nextWidth) });
      };

      const onMouseUp = () => {
        setDragging(false);
        globalThis.removeEventListener("mousemove", onMouseMove);
        globalThis.removeEventListener("mouseup", onMouseUp);
      };

      globalThis.addEventListener("mousemove", onMouseMove);
      globalThis.addEventListener("mouseup", onMouseUp);
    },
    [updateAttributes],
  );

  return (
    <NodeViewWrapper
      as="span"
      className={["rte-resizable-image", selected ? "is-selected" : ""].join(" ")}
      data-drag-handle={false}
    >
      <img
        src={node.attrs.src}
        alt={node.attrs.alt || ""}
        title={node.attrs.title || ""}
        width={width}
        draggable={false}
      />
      <button
        className={[
          "rte-image-resize-handle",
          selected || dragging ? "is-visible" : "",
        ].join(" ")}
        type="button"
        aria-label="Resize image"
        contentEditable={false}
        onMouseDown={handleMouseDown}
      />
    </NodeViewWrapper>
  );
}

export const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      imageId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-image-id"),
        renderHTML: (attributes) => {
          if (!attributes.imageId) {
            return {};
          }

          return { "data-image-id": attributes.imageId };
        },
      },
      imageHash: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-image-hash"),
        renderHTML: (attributes) => {
          if (!attributes.imageHash) {
            return {};
          }

          return { "data-image-hash": attributes.imageHash };
        },
      },
      width: {
        default: null,
        parseHTML: (element) => element.getAttribute("width"),
        renderHTML: (attributes) => {
          if (!attributes.width) {
            return {};
          }

          return { width: attributes.width };
        },
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageComponent);
  },
});
