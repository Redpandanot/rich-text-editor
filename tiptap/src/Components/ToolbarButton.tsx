import type { LucideIcon } from "lucide-react";

import { IconButton } from "./IconButton";

type ToolbarButtonProps = {
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  disabled?: boolean;
  showText?: boolean;
  onClick: () => void;
};

export function ToolbarButton({
  icon: Icon,
  label,
  isActive = false,
  disabled = false,
  showText = false,
  onClick,
}: ToolbarButtonProps) {
  return (
    <IconButton
      icon={
        <span className="inline-flex items-center gap-1.5">
          <Icon size={17} strokeWidth={2.1} />
          {showText ? <span className="text-xs font-medium">{label}</span> : null}
        </span>
      }
      label={label}
      isActive={isActive}
      disabled={disabled}
      className={showText ? "h-8 w-auto px-2.5" : undefined}
      onClick={onClick}
    />
  );
}
