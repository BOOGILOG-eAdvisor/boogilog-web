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
        placeholder="이름, 학번, 학과 검색"
        aria-label="미니홈피 사용자 검색"
      />
    </label>
  );
}
