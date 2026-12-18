
import MainHeader from "./components/MainHeader";
import AcademicSummary from "./components/AcademicSummary";
import GraduationStatus from "./components/GraduationStatus";
import AcademicCalendar from "./components/AcademicCalendar";
import GoalSection from "./components/GoalSection";
import CourseSection from "./components/CourseSection";
import QuickMenu from "./components/QuickMenu";

import { semesterOptions } from "./data/mockMainPage";

import "./mainPage.css";

export default function MainPage() {
  const today = new Date();

  const formattedDate = today.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  return (
    <div className="main-page">
      <MainHeader />

      <main className="main-container" id="dashboard">
        {/* Welcome */}
        <section className="welcome-section">
          <div>
            <span className="welcome-date">{formattedDate}</span>
            <h1>
              안녕하세요, <strong>홍길동</strong>님!
            </h1>
            <p>
              오늘의 대학생활을 확인하고 목표를 향해 나아가 보세요.
            </p>
          </div>

          <select
            className="semester-select"
            defaultValue={semesterOptions[0]}
            aria-label="학기 선택"
          >
            {semesterOptions.map((semester) => (
              <option key={semester} value={semester}>
                {semester}
              </option>
            ))}
          </select>
        </section>

        {/* Academic Overview */}
        <AcademicSummary />

        {/* Main Dashboard Grid */}
        <div className="dashboard-main-grid">
          <div className="dashboard-left">
            <CourseSection />
            <GoalSection />
            <AcademicCalendar />
          </div>

          <aside className="dashboard-right">
            <GraduationStatus />
            <QuickMenu />
          </aside>
        </div>
      </main>

      <footer className="main-footer">
        <span>HANSUNG UNIVERSITY</span>
        <span>STUDENT e-ADVISOR</span>
      </footer>
    </div>
  );
}
