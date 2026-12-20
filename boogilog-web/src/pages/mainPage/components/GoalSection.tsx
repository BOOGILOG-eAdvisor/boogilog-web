
import { useState } from "react";
import { goals, todos } from "../data/mockMainPage";

export default function GoalSection() {
  const [completedTodos, setCompletedTodos] = useState(
    todos.filter((todo) => todo.completed).map((todo) => todo.id)
  );

  const toggleTodo = (id: number) => {
    setCompletedTodos((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <section className="dashboard-card goal-card">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">MY GROWTH</span>
          <h2>목표 및 할 일</h2>
        </div>

        <button type="button" className="small-text-button">
          관리하기 →
        </button>
      </div>

      <div className="goal-subheading">
        <strong>나의 목표</strong>
        <span>{goals.length}개 진행 중</span>
      </div>

      <div className="goal-list">
        {goals.map((goal) => (
          <article className="goal-item" key={goal.id}>
            <div className="goal-item-info">
              <div>
                <span>{goal.category}</span>
                <strong>{goal.title}</strong>
              </div>

              <b>{goal.progress}%</b>
            </div>

            <div className="goal-progress">
              <div style={{ width: `${goal.progress}%` }} />
            </div>
          </article>
        ))}
      </div>

      <div className="todo-divider" />

      <div className="goal-subheading">
        <strong>오늘의 할 일</strong>
        <span>
          {completedTodos.length} / {todos.length} 완료
        </span>
      </div>

      <div className="todo-list">
        {todos.map((todo) => {
          const completed = completedTodos.includes(todo.id);

          return (
            <label className="todo-item" key={todo.id}>
              <input
                type="checkbox"
                checked={completed}
                onChange={() => toggleTodo(todo.id)}
              />

              <span className={completed ? "completed" : ""}>
                {todo.title}
              </span>

              <small>{todo.dueDate}</small>
            </label>
          );
        })}
      </div>
    </section>
  );
}
