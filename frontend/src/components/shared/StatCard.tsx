import type { ReactNode } from 'react';
import { LoadingIndicator } from "./LoadingIndicator";

export function StatCard({
  label,
  value,
  description,
  icon,
  dark = false,
  loading = false,
}: {
  label: string;
  value: ReactNode;
  description: string;
  icon?: ReactNode;
  dark?: boolean;
  loading?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border border-line p-4 relative ${dark ? 'bg-primary text-white' : 'bg-white'}`}
      aria-busy={loading}
    >
      <div className={dark ? 'text-blue-100 text-xs' : 'sub'}>{label}</div>
      <div className="text-3xl font-semibold my-2 min-h-9 flex items-center">
        {loading ? (
          <LoadingIndicator
            label="Carregando"
            size={22}
            className={`text-sm font-normal ${dark ? "text-blue-100" : "text-muted"}`}
          />
        ) : (
          value
        )}
      </div>
      <div className={`text-[11px] ${dark ? 'text-blue-100' : 'text-muted'}`}>{description}</div>
      {icon && (
        <div className="absolute top-4 right-4 bg-blue-50 text-primary p-2 rounded-lg">{icon}</div>
      )}
    </div>
  );
}
export function StatsGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">{children}</div>;
}
