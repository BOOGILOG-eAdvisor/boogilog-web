import { courses } from "../data/mockMainPage";

export default function CourseSection() {
  return (
    <section className="dashboard-card course-card" id="courses">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">MY CURRICULUM</span>
          <h2>이번 학기 (2026-2) 수강 중</h2>
        </div>
        <div className="course-heading-right">
          <strong>18학점</strong>
          <button type="button" className="small-text-button">전체 보기 →</button>
        </div>
      </div>

      <div className="course-list">
        {courses.map((course) => (
          <article className="course-item" key={course.id}>
            <div className="course-color-bar" />
            <div className="course-info">
              <div className="course-title-row">
                <strong>{course.name}</strong>
                <span>{course.credits}학점 · {course.section}</span>
              </div>
              <p>{course.professor} · {course.time}</p>
              <div className="course-track">{course.track} · {course.room}</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
