import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Setup from '@/pages/Setup.tsx';
import Game from '@/pages/Game.tsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Setup />} />
        <Route path="/game/:level" element={<Game />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
