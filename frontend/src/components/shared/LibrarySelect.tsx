import { Select } from "@/components/ui/Select";
import { ALL_LIBRARIES } from "@/lib/constants";
import type { Library } from "@/types/library";

export function LibrarySelect({
  libraries,
  value,
  onChange,
  includeAll = true,
  loading = false,
  disabled = false,
}: {
  libraries: Library[];
  value: string;
  onChange: (value: string) => void;
  includeAll?: boolean;
  loading?: boolean;
  disabled?: boolean;
}) {
  const names = libraries.map((library) => library.name);
  const options = includeAll ? [ALL_LIBRARIES, ...names] : names;

  return (
    <Select
      value={loading ? "Carregando..." : value}
      onChange={onChange}
      options={loading ? ["Carregando..."] : options}
      disabled={loading || disabled}
    />
  );
}
