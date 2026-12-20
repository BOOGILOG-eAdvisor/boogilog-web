export type MiniHomeSort = "recommended" | "followers" | "visitors" | "latest";
export type MiniHomeGradeFilter = "all" | 1 | 2 | 3 | 4;

interface MiniHomeFilterProps {
  grade: MiniHomeGradeFilter;
  department: string;
  departments: string[];
  sort: MiniHomeSort;
  onGradeChange: (grade: MiniHomeGradeFilter) => void;
  onDepartmentChange: (department: string) => void;
  onSortChange: (sort: MiniHomeSort) => void;
}

export default function MiniHomeFilter({
  grade,
  department,
  departments,
  sort,
  onGradeChange,
  onDepartmentChange,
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
          <option value="all">전체 학년</option>
          {[1, 2, 3, 4].map((item) => <option value={item} key={item}>{item}학년</option>)}
        </select>
      </label>
      <label>
        학과
        <select value={department} onChange={(event) => onDepartmentChange(event.target.value)}>
          <option value="all">전체 학과</option>
          {departments.map((item) => <option value={item} key={item}>{item}</option>)}
        </select>
      </label>
      <label className="mini-explore-sort">
        정렬
        <select value={sort} onChange={(event) => onSortChange(event.target.value as MiniHomeSort)}>
          <option value="recommended">추천순</option>
          <option value="followers">팔로워순</option>
          <option value="visitors">방문자순</option>
          <option value="latest">최신순</option>
        </select>
      </label>
    </div>
  );
}
