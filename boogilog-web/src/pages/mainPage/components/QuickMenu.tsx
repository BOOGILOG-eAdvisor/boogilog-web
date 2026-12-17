
import { Link } from "react-router-dom";

export default function QuickMenu() {
  const menus = [
    {
      title: "나의 로드맵",
      description: "진로와 역량 개발 계획",
      icon: "◈",
      path: "/roadmap",
    },
    {
      title: "나의 미니홈피",
      description: "나의 활동과 기록",
      icon: "⌂",
      path: "/mini-home",
    },
    {
      title: "교과 관리",
      description: "과목 및 이수 현황",
      icon: "▤",
      path: "/curriculum",
    },
  ];

  return (
    <section className="dashboard-card quick-menu-card">
      <div className="dashboard-section-heading">
        <div>
          <span className="section-eyebrow">QUICK ACCESS</span>
          <h2>바로가기</h2>
        </div>
      </div>

      <div className="quick-menu-list">
        {menus.map((menu) => (
          <Link
            to={menu.path}
            className="quick-menu-item"
            key={menu.title}
          >
            <div className="quick-menu-icon">{menu.icon}</div>

            <div className="quick-menu-info">
              <strong>{menu.title}</strong>
              <span>{menu.description}</span>
            </div>

            <span className="quick-menu-arrow">›</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
