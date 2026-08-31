import { memo, type ChangeEvent } from "react";
import { TextField } from "@mui/material";

type SearchBarProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

// Generic controlled search input shared by any page that needs to filter a
// list by free-text query (MembersPage, DrugFormularyPage, ...) — keeps the
// label/value/onChange contract in one place instead of a raw TextField per page.
function SearchBar({ label, value, onChange }: SearchBarProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return <TextField label={label} size="small" fullWidth value={value} onChange={handleChange} />;
}

export default memo(SearchBar);
