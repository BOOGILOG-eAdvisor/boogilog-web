import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  ClipboardCheck,
  GraduationCap,
  House,
  LayoutList,
  Route,
  Users,
  Waypoints,
} from "lucide-react";
import MiniHeader from "../../components/layouts/MiniHeader";
import AcademicSummary from "./components/AcademicSummary";
import AcademicCalendar from "./components/AcademicCalendar";
import GoalSection from "./components/GoalSection";
import CourseSection from "./components/CourseSection";
import RoomSection from "../miniHomeP/components/profile/RoomSection";
import "./mainPage.css";

export default function MainPage() {
  const [activeBanner, setActiveBanner] = useState(0);
  const banners = [
    {
      label: "맞춤 추천",
      title: "나만의 로드맵을 만들어볼까요?",
      description: "졸업 요건과 관심 분야를 반영해 앞으로의 학사 계획을 한눈에 정리해 드려요.",
      link: "/roadmap",
      linkText: "로드맵 작성하기",
    },
    {
      label: "진로 탐색",
      title: "다음 학기에 들을 과목을 미리 살펴보세요",
      description: "관심 트랙과 수강 계획에 맞는 교과목을 추천받을 수 있어요.",
      link: "/roadmap",
      linkText: "추천 과목 보기",
    },
    {
      label: "비교과",
      title: "비교과 포인트도 놓치지 마세요",
      description: "졸업 기준과 참여 가능한 프로그램을 확인하고 목표를 관리해 보세요.",
      link: "/mini-home/explore",
      linkText: "비교과 살펴보기",
    },
  ];
  const banner = banners[activeBanner];
  const moveBanner = (direction: number) => {
    setActiveBanner((current) => (current + direction + banners.length) % banners.length);
  };
  const quickButtonGroups = [
    {
      title: "계획하기",
      items: [
        { label: "내 로드맵", icon: Route, link: "/roadmap" },
        { label: "선배 로드맵", icon: Waypoints, link: "/roadmap" },
        { label: "졸업요건", icon: GraduationCap, link: "/roadmap" },
      ],
    },
    {
      title: "기록하기",
      items: [
        { label: "이수내역", icon: ClipboardCheck, link: "/roadmap" },
        { label: "미니홈피", icon: House, link: "/mini-home" },
        { label: "포트폴리오", icon: LayoutList, link: "/mini-home/posts" },
      ],
    },
    {
      title: "찾아보기",
      items: [
        { label: "비교과", icon: BadgeCheck, link: "/mini-home/explore" },
        { label: "트랙 커뮤니티", icon: Users, link: "/mini-home/posts" },
      ],
    },
  ];

  return (
    <div className="main-page">
      <MiniHeader />
      <main className="main-container" id="dashboard">
        <section className="notice-banner" aria-label="추천 공지 배너">
          <div className="notice-banner-copy">
            <span className="notice-banner-label">{banner.label}</span>
            <h1>{banner.title}</h1>
            <p>{banner.description}</p>
            <Link className="notice-banner-button" to={banner.link}>
              {banner.linkText}<span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="notice-banner-visual" aria-hidden="true">
            <span className="notice-banner-orbit orbit-one" />
            <span className="notice-banner-orbit orbit-two" />
            <span className="notice-banner-mark">H</span>
          </div>
          <button
            type="button"
            className="notice-banner-arrow notice-banner-prev"
            aria-label="이전 배너"
            onClick={() => moveBanner(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="notice-banner-arrow notice-banner-next"
            aria-label="다음 배너"
            onClick={() => moveBanner(1)}
          >
            ›
          </button>
          <div className="notice-banner-dots" role="tablist" aria-label="공지 배너 목록">
            {banners.map((item, index) => (
              <button
                type="button"
                key={item.title}
                className={index === activeBanner ? "active" : ""}
                role="tab"
                aria-selected={index === activeBanner}
                aria-label={`${index + 1}번째 배너`}
                onClick={() => setActiveBanner(index)}
              />
            ))}
          </div>
        </section>

        <nav className="quick-button-section" aria-label="메인 바로가기">
          {quickButtonGroups.map((group) => (
            <section className="quick-button-group" aria-labelledby={`quick-${group.title}`} key={group.title}>
              <h2 id={`quick-${group.title}`}>{group.title}</h2>
              <div className="quick-button-list">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link className="quick-button-item" to={item.link} key={item.label}>
                      <span className="quick-button-icon">
                        <Icon size={25} strokeWidth={1.7} aria-hidden="true" />
                      </span>
                      <strong>{item.label}</strong>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>

        <div className="academic-summary-strip">
          <AcademicSummary />
        </div>

        <div className="dashboard-overview-grid">
          <CourseSection />
          <GoalSection />
          <Link className="mini-home-preview" to="/mini-home" aria-label="내 미니홈피 My Room 미리보기 및 이동">
            <RoomSection isOwner={false} />
            <div className="mini-home-preview-action">
              <span>미니홈피로 이동 <b aria-hidden="true">→</b></span>
            </div>
          </Link>
        </div>

        <AcademicCalendar />
      </main>
      <footer className="main-footer">
        <span>HANSUNG UNIVERSITY</span>
        <span>STUDENT e-ADVISOR</span>
      </footer>
    </div>
  );
}
