import { Select } from '@/components/ui/Select';
import { ALL_LIBRARIES } from '@/lib/constants';
import { libraries } from '@/mocks/library';
export function LibrarySelect({
  value,
  onChange,
  includeAll = true,
}: {
  value: string;
  onChange: (value: string) => void;
  includeAll?: boolean;
}) {
  return (
    <Select
      value={value}
      onChange={onChange}
      options={includeAll ? [ALL_LIBRARIES, ...libraries] : libraries}
    />
  );
}
