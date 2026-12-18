import { Routes, Route } from 'react-router-dom';
import MainPage from './pages/mainPage/mainPage';
import MiniHomeP from './pages/miniHomeP/miniHomeP';
import PostsPage from "./pages/miniHomeP/postsPage/postsPage";
import PostWritePage from "./pages/miniHomeP/postsPage/PostWritePage";

function App() {
    return (
        <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/mini-home" element={<MiniHomeP />} />
            <Route path="/mini-home/posts" element={<PostsPage />} />
            <Route path="/mini-home/posts/write" element={<PostWritePage />} />
            <Route path="/postwrite" element={<PostWritePage />} />
        </Routes>
    );
}

export default App;
