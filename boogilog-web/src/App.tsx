import { Routes, Route } from 'react-router-dom';
import MainPage from './pages/mainPage/mainPage';
import MiniHomeP from './pages/miniHomeP/miniHomeP';
import AcademicPlan from './pages/academicPlan/AcademicPlan';

function App() {
    return (
        <Routes>
            <Route path="/" element={<MainPage />} />
            <Route path="/mini-home" element={<MiniHomeP />} />
            <Route path="/roadmap/:step?" element={<AcademicPlan />} />
        </Routes>
    );
}

export default App;
