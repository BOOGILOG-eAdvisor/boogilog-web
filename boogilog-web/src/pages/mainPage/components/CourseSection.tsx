import { courses } from "../data/mockMainPage";

export default function CourseSection() {
  return (
    <section className="dashboard-card course-card" id="courses">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">MY CURRICULUM</span>
          <h2>수강 과목 및 트랙</h2>
        </div>
        <button type="button" className="small-text-button">전체 보기 →</button>
      </div>

      <div className="course-summary">
        <div><span>수강 학점</span><strong>18학점</strong></div>
        <div className="course-tracks"><span>트랙</span><strong>1트랙 자료구조 · 웹프로그래밍　2트랙 컴퓨터그래픽스 · 게임기획</strong></div>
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
