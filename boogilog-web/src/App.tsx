import { Routes, Route } from 'react-router-dom';
import MainPage from './pages/mainPage/mainPage';
import MiniHomeP from './pages/miniHomeP/miniHomeP';
import PostsPage from "./pages/miniHomeP/postsPage/postsPage";

function App() {
    return (
        <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/mini-home" element={<MiniHomeP />} />
            <Route path="/mini-home/posts" element={<PostsPage />} />
        </Routes>
    );
}

export default App;
