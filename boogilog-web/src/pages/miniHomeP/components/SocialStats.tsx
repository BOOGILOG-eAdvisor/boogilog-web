
interface SocialStatsProps {
  visitors: number;
  todayVisitors: number;
  likes: number;
  postCount: number;
}

export default function SocialStats({
  visitors,
  todayVisitors,
  likes,
  postCount,
}: SocialStatsProps) {
  const stats = [
    { label: "TOTAL", value: visitors.toLocaleString() },
    { label: "TODAY", value: todayVisitors.toLocaleString() },
    { label: "LIKES", value: likes.toLocaleString() },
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
