import { Outlet } from 'react-router-dom';
import Navbar from '../pages/public/Landing/components/Navbar/index.jsx';
import Footer from '../pages/public/Landing/components/Footer/index.jsx';

export default function PublicLayout() {
  return (
    <main className="min-h-screen bg-[#05070d] text-[#e8ecf4]">
      <Navbar />
      <Outlet />
      <Footer />
    </main>
  );
}
