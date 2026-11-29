import { Select } from "@/components/ui/Select";
import { ALL_LIBRARIES } from "@/lib/constants";
import type { Library } from "@/types/library";

export function LibrarySelect({
  libraries,
  value,
  onChange,
  includeAll = true,
}: {
  libraries: Library[];
  value: string;
  onChange: (value: string) => void;
  includeAll?: boolean;
}) {
  const names = libraries.map((library) => library.name);

  return (
    <Select
      value={value}
      onChange={onChange}
      options={includeAll ? [ALL_LIBRARIES, ...names] : names}
    />
  );
}
