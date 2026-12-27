import { Search } from "lucide-react";

interface MiniHomeSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export default function MiniHomeSearch({ value, onChange }: MiniHomeSearchProps) {
  return (
    <label className="mini-explore-search">
      <Search size={19} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search by name or track"
        aria-label="Search mini-homes by name or track"
      />
    </label>
  );
}
