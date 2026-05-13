import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../Header/Header';
import Sidebar from '../Sidebar/Sidebar';
import styles from './Layout.module.scss';

const MOBILE_BREAKPOINT = 768;

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  const isLoginPage = location.pathname === '/login';

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < MOBILE_BREAKPOINT;
      setIsMobile(mobile);

      setSidebarOpen(!mobile);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);


  const contentShifted = !isMobile && sidebarOpen;

  return (
    <div className={styles.layout}>
      {}
      <Header
        isMobile={isMobile}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        isLoginPage={isLoginPage}
      />

      {}
      {!isLoginPage && (
        <Sidebar open={sidebarOpen} onToggle={toggleSidebar} isMobile={isMobile} />
      )}

      <div
        className={`
          ${styles.content} 
          ${styles.withHeader} 
          ${!isLoginPage && contentShifted ? styles.sidebarOpen : ''}
          ${!isLoginPage && !contentShifted && !isMobile ? styles.sidebarCollapsed : ''}
        `}
      >
        <main className={styles.main}>
          <div className={styles.pageContent}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}