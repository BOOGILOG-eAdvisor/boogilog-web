import { useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import MainPage from './pages/mainPage/mainPage';
import MiniHomeP from './pages/miniHomeP/miniHomeP';
import PostsPage from "./pages/miniHomeP/postsPage/postsPage";
import PostWritePage from "./pages/miniHomeP/postsPage/PostWritePage";
import ExplorePage from "./pages/miniHomeP/explorePage/explorePage";
import MiniHomeUserPage from "./pages/miniHomeP/MiniHomeUserPage";
import AcademicPlan from './pages/academicPlan/AcademicPlan';
import LoginPage from './pages/auth/LoginPage';
import ProfileSettingsPage from './pages/settings/ProfileSettingsPage';

function App() {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        if (pathname.startsWith('/mini-home')) {
            window.scrollTo(0, 0);
        }
    }, [pathname]);

    useEffect(() => {
        const handleAuthExpired = () => {
            if (pathname !== '/login' && pathname !== '/') navigate('/login', { replace: true });
        };
        window.addEventListener('boogilog:auth-expired', handleAuthExpired);
        return () => window.removeEventListener('boogilog:auth-expired', handleAuthExpired);
    }, [navigate, pathname]);

    return (
        <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/main" element={<MainPage />} />
            <Route path="/settings/profile" element={<ProfileSettingsPage />} />
            <Route path="/mini-home" element={<MiniHomeP />} />
            <Route path="/mini-home/explore" element={<ExplorePage />} />
            <Route path="/mini-home/posts" element={<PostsPage />} />
            <Route path="/mini-home/posts/write" element={<PostWritePage />} />
            <Route path="/mini-home/:userId" element={<MiniHomeUserPage />} />
            <Route path="/postwrite" element={<PostWritePage />} />
            <Route path="/roadmap/:step?" element={<AcademicPlan />} />
        </Routes>
    );
}

export default App;
