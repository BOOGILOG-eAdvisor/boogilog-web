
import { useMemo, useState } from "react";
import { calendarEvents } from "../data/mockMainPage";

const eventColors: Record<string, string> = {
  academic: "event-blue",
  class: "event-sky",
  extracurricular: "event-green",
  personal: "event-pink",
  assignment: "event-yellow",
};

const eventLabels: Record<string, string> = {
  academic: "학사",
  class: "수업",
  extracurricular: "비교과",
  personal: "개인",
  assignment: "과제",
};

export default function AcademicCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  const dates = Array.from(
    { length: firstDay + lastDate },
    (_, index) => index - firstDay + 1
  );

  const selectedEvents = useMemo(
    () => calendarEvents.filter((event) => event.date === selectedDate),
    [selectedDate]
  );

  const moveMonth = (amount: number) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <section className="dashboard-card calendar-card" id="calendar">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">SCHEDULE</span>
          <h2>학사 일정</h2>
        </div>

        <button type="button" className="small-text-button">
          전체 일정 →
        </button>
      </div>

      <div className="calendar-month">
        <button
          type="button"
          onClick={() => moveMonth(-1)}
          aria-label="이전 달"
        >
          ‹
        </button>

        <strong>
          {year}년 {month + 1}월
        </strong>

        <button
          type="button"
          onClick={() => moveMonth(1)}
          aria-label="다음 달"
        >
          ›
        </button>
      </div>

      <div className="calendar-grid">
        {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
          <div className="calendar-weekday" key={day}>
            {day}
          </div>
        ))}

        {dates.map((date, index) => {
          const validDate = date > 0 && date <= lastDate;
          const dateString = validDate
            ? `${year}-${String(month + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`
            : "";

          const events = calendarEvents.filter(
            (event) => event.date === dateString
          );

          const isSelected = dateString === selectedDate;
          const isToday = dateString === today;

          return (
            <button
              type="button"
              key={index}
              disabled={!validDate}
              className={[
                "calendar-date",
                isSelected ? "selected" : "",
                isToday ? "today" : "",
              ].join(" ")}
              onClick={() => setSelectedDate(dateString)}
            >
              <span>{validDate ? date : ""}</span>

              <div className="calendar-event-dots">
                {events.slice(0, 3).map((event) => (
                  <i
                    key={event.id}
                    className={eventColors[event.category]}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>

      <div className="calendar-legend">
        {Object.entries(eventLabels).map(([key, label]) => (
          <span key={key}>
            <i className={eventColors[key]} />
            {label}
          </span>
        ))}
      </div>

      <div className="calendar-event-list">
        <div className="calendar-event-heading">
          <strong>{selectedDate.replaceAll("-", ".")}</strong>
          <span>{selectedEvents.length}개의 일정</span>
        </div>

        {selectedEvents.length > 0 ? (
          selectedEvents.map((event) => (
            <div className="calendar-event-item" key={event.id}>
              <i className={eventColors[event.category]} />
              <span>{event.title}</span>
              <small>{eventLabels[event.category]}</small>
            </div>
          ))
        ) : (
          <p className="calendar-empty">
            등록된 일정이 없습니다.
          </p>
        )}
      </div>
    </section>
  );
}
