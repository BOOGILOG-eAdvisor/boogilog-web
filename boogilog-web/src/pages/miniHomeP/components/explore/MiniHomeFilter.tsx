export type MiniHomeSort = "likes" | "recent";
export type MiniHomeGradeFilter = "all" | 1 | 2 | 3 | 4;

interface MiniHomeFilterProps {
  grade: MiniHomeGradeFilter;
  track: string;
  tracks: string[];
  sort: MiniHomeSort;
  onGradeChange: (grade: MiniHomeGradeFilter) => void;
  onTrackChange: (track: string) => void;
  onSortChange: (sort: MiniHomeSort) => void;
}

export default function MiniHomeFilter({
  grade,
  track,
  tracks,
  sort,
  onGradeChange,
  onTrackChange,
  onSortChange,
}: MiniHomeFilterProps) {
  return (
    <div className="mini-explore-filters">
      <label>
        학년
        <select
          value={grade}
          onChange={(event) => onGradeChange(event.target.value === "all" ? "all" : Number(event.target.value) as 1 | 2 | 3 | 4)}
        >
          <option value="all">All grades</option>
          {[1, 2, 3, 4].map((item) => <option value={item} key={item}>{item}학년</option>)}
        </select>
      </label>
      <label>
        Track
        <select value={track} onChange={(event) => onTrackChange(event.target.value)}>
          <option value="all">전체 학과</option>
          {tracks.map((item) => <option value={item} key={item}>{item}</option>)}
        </select>
      </label>
      <label className="mini-explore-sort">
        정렬
        <select value={sort} onChange={(event) => onSortChange(event.target.value as MiniHomeSort)}>
          <option value="likes">좋아요순</option>
          <option value="recent">최신순</option>
        </select>
      </label>
    </div>
  );
}
