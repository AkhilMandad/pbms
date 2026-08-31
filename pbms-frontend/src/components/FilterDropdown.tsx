import { memo, useId } from "react";
import { FormControl, InputLabel, MenuItem, Select, type SelectChangeEvent } from "@mui/material";

type FilterDropdownProps<T extends string> = {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  minWidth?: number;
};

// Generic single-select filter shared by any page that filters a list by one
// of a fixed set of values (status, formulary tier, ...) — pass the option
// list (including an "All" entry if the caller wants one) and it just works.
function FilterDropdown<T extends string>({ label, value, options, onChange, minWidth = 160 }: FilterDropdownProps<T>) {
  const labelId = useId();

  const handleChange = (event: SelectChangeEvent) => {
    onChange(event.target.value as T);
  };

  return (
    <FormControl size="small" sx={{ minWidth }}>
      <InputLabel id={labelId}>{label}</InputLabel>
      <Select labelId={labelId} label={label} value={value} onChange={handleChange}>
        {options.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

// memo() erases the generic signature, so it's cast back to the generic
// function type for callers.
export default memo(FilterDropdown) as typeof FilterDropdown;
