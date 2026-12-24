import { useState } from "react";
import { goals, todos } from "../data/mockMainPage";

const weeklyTodos = [
  { id: 4, title: "진로 상담 신청하기", dueDate: "수요일" },
  { id: 5, title: "비교과 프로그램 찾아보기", dueDate: "금요일" },
  { id: 6, title: "프로젝트 주간 회고 작성", dueDate: "일요일" },
];

export default function GoalSection() {
  const [completedTodos, setCompletedTodos] = useState(
    todos.filter((todo) => todo.completed).map((todo) => todo.id)
  );
  const [completedWeeklyTodos, setCompletedWeeklyTodos] = useState<number[]>([]);

  const toggleTodo = (id: number, weekly = false) => {
    const setCompleted = weekly ? setCompletedWeeklyTodos : setCompletedTodos;
    setCompleted((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <section className="dashboard-card goal-card roadmap-card" id="roadmap">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">MY ROADMAP</span>
          <h2>나의 학교생활 로드맵</h2>
        </div>
        <a className="small-text-button roadmap-manage-link" href="/roadmap">로드맵 관리 →</a>
      </div>

      <p className="roadmap-intro">학교생활과 진로 목표를 오늘의 실천으로 이어가 보세요.</p>

      <div className="roadmap-goals">
        <div className="goal-subheading">
          <strong>나의 목표</strong>
          <span>{goals.length}개 진행 중</span>
        </div>
        <div className="goal-list">
          {goals.map((goal) => (
            <article className="goal-item" key={goal.id}>
              <div className="goal-item-info">
                <div><span>{goal.category}</span><strong>{goal.title}</strong></div>
                <b>{goal.progress}%</b>
              </div>
              <div className="goal-progress"><div style={{ width: `${goal.progress}%` }} /></div>
            </article>
          ))}
        </div>
      </div>

      <div className="roadmap-task-columns">
        <div className="roadmap-task-group">
          <div className="goal-subheading">
            <strong>오늘 할 일</strong>
            <span>{completedTodos.length} / {todos.length} 완료</span>
          </div>
          <div className="todo-list">
            {todos.map((todo) => {
              const completed = completedTodos.includes(todo.id);
              return (
                <label className="todo-item" key={todo.id}>
                  <input type="checkbox" checked={completed} onChange={() => toggleTodo(todo.id)} />
                  <span className={completed ? "completed" : ""}>{todo.title}</span>
                  <small>{todo.dueDate}</small>
                </label>
              );
            })}
          </div>
        </div>
        <div className="roadmap-task-group">
          <div className="goal-subheading">
            <strong>이번 주 할 일</strong>
            <span>{completedWeeklyTodos.length} / {weeklyTodos.length} 완료</span>
          </div>
          <div className="todo-list">
            {weeklyTodos.map((todo) => {
              const completed = completedWeeklyTodos.includes(todo.id);
              return (
                <label className="todo-item" key={todo.id}>
                  <input type="checkbox" checked={completed} onChange={() => toggleTodo(todo.id, true)} />
                  <span className={completed ? "completed" : ""}>{todo.title}</span>
                  <small>{todo.dueDate}</small>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
