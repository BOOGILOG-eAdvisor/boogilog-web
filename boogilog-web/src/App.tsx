import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import MainPage from './pages/mainPage/mainPage';
import MiniHomeP from './pages/miniHomeP/miniHomeP';
import PostsPage from "./pages/miniHomeP/postsPage/postsPage";
import PostWritePage from "./pages/miniHomeP/postsPage/PostWritePage";
import ExplorePage from "./pages/miniHomeP/explorePage/explorePage";
import MiniHomeUserPage from "./pages/miniHomeP/MiniHomeUserPage";
import AcademicPlan from './pages/academicPlan/AcademicPlan';
import LoginPage from './pages/auth/LoginPage';
import V2App from './v2/V2App';
import { getAuthToken, liveApi } from './pages/auth/authApi';

function App() {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const handleExpired = () => navigate(window.location.pathname.startsWith('/v2') ? '/v2/login' : '/login', { replace: true });
        window.addEventListener('boogilog-auth-expired', handleExpired);
        return () => window.removeEventListener('boogilog-auth-expired', handleExpired);
    }, [navigate]);

    useEffect(() => {
        if (pathname.startsWith('/mini-home')) {
            window.scrollTo(0, 0);
        }
    }, [pathname]);

    return (
        <Routes>
            <Route path="/" element={<Navigate to="/v2/guest" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/main" element={<MainPage />} />
            <Route path="/mini-home" element={<MiniHomeP />} />
            <Route path="/mini-home/explore" element={<ExplorePage />} />
            <Route path="/mini-home/posts" element={<PostsPage />} />
            <Route path="/mini-home/posts/write" element={<PostWritePage />} />
            <Route path="/mini-home/:userId" element={<MiniHomeUserPage />} />
            <Route path="/postwrite" element={<PostWritePage />} />
            <Route path="/v2/*" element={<V2App />} />
            <Route path="/roadmap/:step?" element={liveApi && !getAuthToken() ? <Navigate to="/login" replace /> : <AcademicPlan />} />
        </Routes>
    );
}

export default App;
