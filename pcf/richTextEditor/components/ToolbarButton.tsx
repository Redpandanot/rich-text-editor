import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { IconButton } from "./IconButton";

interface ToolbarButtonProps {
  icon: LucideIcon;
  label: string;
  isActive?: boolean;
  disabled?: boolean;
  showText?: boolean;
  onClick: () => void;
}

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
        <span className="rte-toolbar-button-content">
          <Icon size={17} strokeWidth={2.1} />
          {showText ? <span className="rte-toolbar-button-text">{label}</span> : null}
        </span>
      }
      label={label}
      isActive={isActive}
      disabled={disabled}
      className={showText ? "with-text" : undefined}
      onClick={onClick}
    />
  );
}
