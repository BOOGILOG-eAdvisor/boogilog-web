
import { courses } from "../data/mockMainPage";

export default function CourseSection() {
  return (
    <section className="dashboard-card course-card" id="courses">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">MY CURRICULUM</span>
          <h2>수강 과목 및 트랙</h2>
        </div>

        <button type="button" className="small-text-button">
          전체 보기 →
        </button>
      </div>

      <div className="course-summary">
        <div>
          <span>수강 과목</span>
          <strong>{courses.length}개</strong>
        </div>

        <div>
          <span>선택 트랙</span>
          <strong>소프트웨어 · 게임</strong>
        </div>
      </div>

        <div className="course-list">
        {courses.map((course) => (
            <article className="course-item" key={course.id}>
            <div className="course-color-bar" />

            <div className="course-info">
                <div className="course-title-row">
                <strong>{course.name}</strong>
                <span>{course.type}</span>
                </div>

                <p>{course.professor} · {course.time}</p>

                <div className="course-track">
                TRACK · {course.track}
                </div>
            </div>

            <span className="course-arrow">›</span>
            </article>
        ))}
        </div>

    </section>
  );
}
