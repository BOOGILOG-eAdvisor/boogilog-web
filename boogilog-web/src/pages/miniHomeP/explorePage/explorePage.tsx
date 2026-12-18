import { useMemo, useState } from "react";
import MiniHeader from "../../../components/layouts/MiniHeader";
import { mockMiniHomes } from "../data/mockMiniHomes";
import MiniHomeFilter, { type MiniHomeGradeFilter, type MiniHomeSort } from "../components/explore/MiniHomeFilter";
import MiniHomeList from "../components/explore/MiniHomeList";
import MiniHomeSearch from "../components/explore/MiniHomeSearch";
import { sortMiniHomes } from "../components/explore/sortMiniHomes";
import "./explorePage.css";

const PAGE_SIZE = 12;

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState<MiniHomeGradeFilter>("all");
  const [department, setDepartment] = useState("all");
  const [sort, setSort] = useState<MiniHomeSort>("recommended");
  const [page, setPage] = useState(1);

  const departments = useMemo(
    () => [...new Set(mockMiniHomes.map((user) => user.department))].sort((a, b) => a.localeCompare(b, "ko")),
    []
  );

  const filteredUsers = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("ko-KR");
    const matches = mockMiniHomes.filter((user) => {
      const cohort = `${String(user.admissionYear).slice(-2)}학번`;
      const matchesQuery = !keyword || [
        user.name,
        user.studentNumber,
        cohort,
        user.department,
      ].some((field) => field.toLocaleLowerCase("ko-KR").includes(keyword));
      const matchesGrade = grade === "all" || user.grade === grade;
      const matchesDepartment = department === "all" || user.department === department;
      return matchesQuery && matchesGrade && matchesDepartment;
    });
    return sortMiniHomes(matches, sort);
  }, [query, grade, department, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const pageUsers = filteredUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const resetPage = () => setPage(1);

  return (
    <div className="mini-explore-page">
      <MiniHeader isOwner={false} />
      <main className="mini-explore-container">
        <header className="mini-explore-intro">
          <span className="mini-explore-eyebrow">DISCOVER STUDENT SPACES</span>
          <h1>미니홈피 탐색</h1>
          <p>한성대학교 학생들의 관심사와 대학생활을 둘러보세요.</p>
        </header>

        <section className="mini-explore-controls" aria-label="미니홈피 검색과 필터">
          <MiniHomeSearch value={query} onChange={(value) => { setQuery(value); resetPage(); }} />
          <MiniHomeFilter
            grade={grade}
            department={department}
            departments={departments}
            sort={sort}
            onGradeChange={(value) => { setGrade(value); resetPage(); }}
            onDepartmentChange={(value) => { setDepartment(value); resetPage(); }}
            onSortChange={(value) => { setSort(value); resetPage(); }}
          />
        </section>

        <div className="mini-explore-results" aria-live="polite">
          <span>미니홈피 <strong>{filteredUsers.length.toLocaleString()}</strong>개</span>
          <span>{page} / {pageCount} 페이지</span>
        </div>

        <MiniHomeList users={pageUsers} />

        {filteredUsers.length > 0 && (
          <nav className="mini-explore-pagination" aria-label="미니홈피 페이지 이동">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>
              이전
            </button>
            <span>{page} <i>/</i> {pageCount}</span>
            <button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>
              다음
            </button>
          </nav>
        )}
      </main>
    </div>
  );
}
