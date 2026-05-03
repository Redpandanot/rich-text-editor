import * as React from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "../utils/cn";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: ReactNode;
  label: string;
  isActive?: boolean;
};

export function IconButton({
  icon,
  label,
  isActive = false,
  className,
  onMouseDown,
  ...buttonProps
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={isActive || undefined}
      className={cn("rte-icon-button", isActive && "is-active", className)}
      onMouseDown={(event) => {
        event.preventDefault();
        onMouseDown?.(event);
      }}
      {...buttonProps}
    >
      {icon}
    </button>
  );
}
