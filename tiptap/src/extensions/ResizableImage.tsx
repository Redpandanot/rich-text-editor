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
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
      };

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    },
    [updateAttributes],
  );

  return (
    <NodeViewWrapper
      as="span"
      className={[
        "relative inline-block max-w-full leading-none",
        selected ? "ring-2 ring-blue-600 ring-offset-2" : "",
      ].join(" ")}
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
          "absolute -right-2 bottom-2 h-3.5 w-3.5 cursor-nwse-resize rounded-full border-2 border-white bg-blue-600 shadow-[0_1px_8px_rgba(15,23,42,0.25)]",
          selected || dragging ? "opacity-100" : "opacity-0",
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
