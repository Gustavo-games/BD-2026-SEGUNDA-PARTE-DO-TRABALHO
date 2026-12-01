import { LoaderCircle } from "lucide-react";

export function LoadingIndicator({
  label = "Carregando...",
  className = "",
  size = 16,
}: {
  label?: string;
  className?: string;
  size?: number;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 ${className}`}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="animate-spin shrink-0" size={size} aria-hidden />
      <span>{label}</span>
    </span>
  );
}

export function LoadingTableRow({
  colSpan,
  label = "Carregando dados...",
}: {
  colSpan: number;
  label?: string;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="!py-10 text-center text-muted">
        <LoadingIndicator label={label} />
      </td>
    </tr>
  );
}
