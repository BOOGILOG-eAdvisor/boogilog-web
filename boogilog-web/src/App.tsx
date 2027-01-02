import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import V2App from './v2/V2App';

function App() {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const handleExpired = () => navigate('/v2/login', { replace: true });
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
            <Route path="/login" element={<Navigate to="/v2/login" replace />} />
            <Route path="/main" element={<Navigate to="/v2" replace />} />
            <Route path="/mini-home" element={<Navigate to="/v2/home" replace />} />
            <Route path="/mini-home/explore" element={<Navigate to="/v2/explore" replace />} />
            <Route path="/mini-home/posts" element={<Navigate to="/v2/posts" replace />} />
            <Route path="/mini-home/posts/write" element={<Navigate to="/v2/posts/write" replace />} />
            <Route path="/mini-home/:userId" element={<Navigate to="/v2/explore" replace />} />
            <Route path="/postwrite" element={<Navigate to="/v2/posts/write" replace />} />
            <Route path="/v2/*" element={<V2App />} />
            <Route path="/roadmap/:step?" element={<Navigate to="/v2/roadmap" replace />} />
            <Route path="*" element={<Navigate to="/v2/guest" replace />} />
        </Routes>
    );
}

export default App;
