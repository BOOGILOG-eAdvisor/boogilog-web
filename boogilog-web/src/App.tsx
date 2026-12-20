import { Routes, Route } from 'react-router-dom';
import MainPage from './pages/mainPage/mainPage';
import MiniHomeP from './pages/miniHomeP/miniHomeP';
import PostsPage from "./pages/miniHomeP/postsPage/postsPage";
import PostWritePage from "./pages/miniHomeP/postsPage/PostWritePage";
import ExplorePage from "./pages/miniHomeP/explorePage/explorePage";
import MiniHomeUserPage from "./pages/miniHomeP/MiniHomeUserPage";
import AcademicPlan from './pages/academicPlan/AcademicPlan';

function App() {
    return (
        <Routes>
            <Route path="/" element={<MainPage />} />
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
