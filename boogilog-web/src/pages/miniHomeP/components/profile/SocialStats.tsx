
interface SocialStatsProps {
  visitors: number;
  todayVisitors: number;
  follows: number;
  postCount: number;
}

export default function SocialStats({
  visitors,
  todayVisitors,
  follows,
  postCount,
}: SocialStatsProps) {
  const stats = [
    { label: "TOTAL", value: visitors.toLocaleString() },
    { label: "TODAY", value: todayVisitors.toLocaleString() },
    { label: "FOLLOWS", value: follows.toLocaleString() },
    { label: "POSTS", value: postCount.toLocaleString() },
  ];

  return (
    <section className="social-stats">
      {stats.map((stat) => (
        <div className="stat-item" key={stat.label}>
          <span>{stat.label}</span>
          <strong>{stat.value}</strong>
        </div>
      ))}
    </section>
  );
}
