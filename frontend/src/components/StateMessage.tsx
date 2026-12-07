interface StateMessageProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: "default" | "error";
}

export function StateMessage({
  title,
  description,
  actionLabel,
  onAction,
  variant = "default",
}: StateMessageProps) {
  return (
    <div
      className={`state-message ${variant === "error" ? "state-message--error" : ""}`}
      role={variant === "error" ? "alert" : "status"}
    >
      <strong className="state-title">{title}</strong>
      <p className="state-description">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="state-action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
