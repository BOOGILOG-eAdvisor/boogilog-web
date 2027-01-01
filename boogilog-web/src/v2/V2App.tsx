import { useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import "./v2.css";
import { liveApi, getAuthToken } from "../pages/auth/authApi";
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
  const mockOnly = ["/v2", "/v2/", "/v2/home", "/v2/home/senior", "/v2/posts", "/v2/posts/write", "/v2/explore", "/v2/portfolio", "/v2/programs", "/v2/activities", "/v2/certs"].includes(pathname);
  const protectedScreen = (screen: React.ReactNode) => liveApi && !getAuthToken() ? <Navigate to="/v2/login" replace /> : screen;
  return (
    <div className="v2">
      {liveApi && mockOnly && <div role="status" style={{ background:"#FFF7E0",color:"#92400E",padding:"8px 24px",textAlign:"center",fontSize:13 }}>이 화면은 아직 시연 데이터예요. 서버 저장 기능은 연결 중이에요.</div>}
      <Routes>
        <Route index element={protectedScreen(<MainPage />)} />
        <Route path="login" element={<LoginPage />} />
        <Route path="guest" element={<GuestPage />} />
        <Route path="start" element={protectedScreen(<FirstLoginPage />)} />
        <Route path="roadmap" element={protectedScreen(<RoadmapPage />)} />
        <Route path="home/senior" element={<BoogiHomePage />} />
        <Route path="home" element={protectedScreen(<MyRoomPage />)} />
        <Route path="posts" element={<PostPage />} />
        <Route path="posts/write" element={protectedScreen(<PostWritePage />)} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="portfolio" element={protectedScreen(<PortfolioPage />)} />
        <Route path="courses" element={protectedScreen(<CoursesPage />)} />
        <Route path="record" element={protectedScreen(<RecordPage />)} />
        <Route path="programs" element={<ProgramsPage />} />
        <Route path="activities" element={<ActivitiesPage />} />
        <Route path="certs" element={<CertsPage />} />
        <Route path="track" element={protectedScreen(<OnboardingPage />)} />
        <Route path="admin" element={<AdminPage />} />
      </Routes>
    </div>
  );
}
