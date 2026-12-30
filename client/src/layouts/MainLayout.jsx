import { Outlet } from 'react-router-dom';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';

const MainLayout = ({ children }) => {
  return (
    <div className="app-ambient-bg min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      <Navbar />
      <div className="flex-1">{children || <Outlet />}</div>
      <Footer />
    </div>
  );
};

export default MainLayout;
