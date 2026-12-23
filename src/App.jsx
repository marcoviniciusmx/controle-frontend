import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import Landing from './pages/public/Landing/index.jsx';
import Login from './pages/auth/Login/index.jsx';
import Cadastro from './pages/auth/Cadastro/index.jsx';
import Sala from './pages/app/Sala/index.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/sala" element={<Sala />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
