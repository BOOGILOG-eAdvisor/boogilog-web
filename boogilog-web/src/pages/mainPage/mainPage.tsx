import { Link } from "react-router-dom";
import MiniHeader from "../../components/layouts/MiniHeader";
import AcademicSummary from "./components/AcademicSummary";
import AcademicCalendar from "./components/AcademicCalendar";
import GoalSection from "./components/GoalSection";
import CourseSection from "./components/CourseSection";
import RoomSection from "../miniHomeP/components/profile/RoomSection";
import "./mainPage.css";

export default function MainPage() {
  const today = new Date();
  const formattedDate = today.toLocaleDateString("ko-KR", {
    year: "numeric", month: "long", day: "numeric", weekday: "long",
  });

  return (
    <div className="main-page">
      <MiniHeader />
      <main className="main-container" id="dashboard">
        <section className="welcome-section">
          <div>
            <span className="welcome-date">{formattedDate}</span>
            <h1>안녕하세요, <strong>학생님</strong></h1>
            <p>오늘의 학업 현황을 확인하고 목표를 향해 나아가 보세요.</p>
          </div>
        </section>

        <div className="dashboard-overview-grid">
          <CourseSection />
          <AcademicSummary />
          <GoalSection />
          <Link className="mini-home-preview" to="/mini-home" aria-label="내 미니홈피 My Room 미리보기 및 이동">
            <RoomSection isOwner={false} />
            <div className="mini-home-preview-action">
              <span>미니홈피로 이동 <b aria-hidden="true">→</b></span>
            </div>
          </Link>
        </div>

        <AcademicCalendar />
      </main>
      <footer className="main-footer">
        <span>HANSUNG UNIVERSITY</span>
        <span>STUDENT e-ADVISOR</span>
      </footer>
    </div>
  );
}
