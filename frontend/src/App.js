import './App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AllPosts from './components/AllPosts';
import Create from './components/Create';
import Navbar from './components/Navbar';
import Edit from './components/Edit';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar />
        <main className="workspace" id="main-content">
          <Routes>
            <Route path="/" element={<AllPosts />} />
            <Route path="/create" element={<Create />} />
            <Route path="/edit/:id" element={<Edit />} />
            <Route path="/edit" element={<Edit />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
