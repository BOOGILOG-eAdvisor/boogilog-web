
import type { GuestbookEntry } from "../../data/mockMiniHomes";

interface GuestbookSectionProps {
  entries: GuestbookEntry[];
}

export default function GuestbookSection({
  entries,
}: GuestbookSectionProps) {
  return (
    <section className="guestbook-section">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">COMMUNICATION</span>
          <h2>Guestbook</h2>
        </div>

        <button type="button" className="text-button">
          방명록 전체 보기 →
        </button>
      </div>

      <div className="guestbook-list">
        {entries.map((entry) => (
          <article className="guestbook-item" key={entry.id}>
            <div className="guestbook-avatar">👤</div>

            <div className="guestbook-content">
              <div className="guestbook-writer">
                <strong>{entry.writer}</strong>
                <span>{entry.date}</span>
              </div>
              <p>{entry.content}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
