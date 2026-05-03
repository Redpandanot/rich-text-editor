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
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-500 transition-colors",
        "hover:border-slate-400 hover:bg-slate-50 hover:text-slate-800",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/25 focus-visible:border-blue-600",
        "disabled:cursor-not-allowed disabled:opacity-45",
        isActive && "border-blue-600 bg-blue-50 text-blue-700",
        className,
      )}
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
