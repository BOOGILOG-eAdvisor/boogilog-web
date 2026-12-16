import { Routes, Route } from 'react-router-dom';
import MainPage from './pages/mainPage/mainPage';
import MiniHomeP from './pages/miniHomeP/miniHomeP';

function App() {
    return (
        <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/mini-home" element={<MiniHomeP />} />
        </Routes>
    );
}

export default App;
