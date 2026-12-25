import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function IconButton({
  label,
  icon: Icon,
  onClick,
  disabled,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className="iconBtn"
      type="button"
      disabled={disabled}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon size={21} />
    </button>
  );
}
