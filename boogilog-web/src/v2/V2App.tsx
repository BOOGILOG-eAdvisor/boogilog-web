import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import "./v2.css";
import MainPage from "./pages/Main";
import LoginPage from "./pages/Login";
import GuestPage from "./pages/Guest";
import FirstLoginPage from "./pages/FirstLogin";
import RoadmapPage from "./pages/Roadmap";
import BoogiHomePage from "./pages/BoogiHome";
import MyRoomPage from "./pages/MyRoom";
import PostPage from "./pages/Post";
import PostWritePage from "./pages/PostWrite";
import ExplorePage from "./pages/Explore";
import PortfolioPage from "./pages/Portfolio";
import CoursesPage from "./pages/Courses";
import RecordPage from "./pages/Record";
import ProgramsPage from "./pages/Programs";
import ActivitiesPage from "./pages/Activities";
import CertsPage from "./pages/Certs";
import OnboardingPage from "./pages/Onboarding";
import AdminPage from "./pages/Admin";

/** 시안 화면 전체 (/v2/...). 기존 화면(/main, /mini-home, /roadmap)과 따로 동작해요. */
export default function V2App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="v2">
      <Routes>
        <Route index element={<MainPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="guest" element={<GuestPage />} />
        <Route path="start" element={<FirstLoginPage />} />
        <Route path="roadmap" element={<RoadmapPage />} />
        <Route path="home/senior" element={<BoogiHomePage />} />
        <Route path="home" element={<MyRoomPage />} />
        <Route path="posts" element={<PostPage />} />
        <Route path="posts/write" element={<PostWritePage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="portfolio" element={<PortfolioPage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="record" element={<RecordPage />} />
        <Route path="programs" element={<ProgramsPage />} />
        <Route path="activities" element={<ActivitiesPage />} />
        <Route path="certs" element={<CertsPage />} />
        <Route path="track" element={<OnboardingPage />} />
        <Route path="admin" element={<AdminPage />} />
      </Routes>
    </div>
  );
}
