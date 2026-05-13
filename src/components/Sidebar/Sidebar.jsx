import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styles from './Sidebar.module.scss';

export default function Sidebar({ open, onToggle, isMobile }) {
  const location = useLocation();
  const isBlogRoute =
    location.pathname.startsWith('/posts') || location.pathname.startsWith('/comments');
  const [blogExpanded, setBlogExpanded] = useState(true);

  const handleNavClick = () => {
    if (isMobile) onToggle();
  };

  const navClass = ({ isActive }) =>
    `${styles.navItem} ${isActive ? styles.active : ''}`;

  const subNavClass = ({ isActive }) =>
    `${styles.navItem} ${styles.subItem} ${isActive ? styles.active : ''}`;

  return (
    <>
      {isMobile && open && <div className={styles.overlay} onClick={onToggle} />}

      {!open && (
        <aside className={styles.sidebarCollapsed}>
          <button className={styles.expandBtn} onClick={onToggle} aria-label="Развернуть меню">
            {'>>>'}
          </button>
        </aside>
      )}

      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.logoRow}>
          <span className={styles.adminLabel}>ADMIN</span>
          <button className={styles.collapseBtn} onClick={onToggle} aria-label="Свернуть меню">
            {'<<<'}
          </button>
        </div>

        <nav className={styles.nav}>
          <NavLink to="/" className={navClass} onClick={handleNavClick} end>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
            <span>Главная</span>
          </NavLink>

          <NavLink to="/users" className={navClass} onClick={handleNavClick}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
            </svg>
            <span>Пользователи</span>
          </NavLink>

          <NavLink to="/todos" className={navClass} onClick={handleNavClick}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" />
            </svg>
            <span>Задания</span>
          </NavLink>

          <NavLink to="/photos" className={navClass} onClick={handleNavClick}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
            </svg>
            <span>Картинки</span>
          </NavLink>

          <NavLink to="/albums" className={navClass} onClick={handleNavClick}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z" />
            </svg>
            <span>Альбомы</span>
          </NavLink>

          <div className={styles.group}>
            <button
              className={`${styles.groupHeader} ${isBlogRoute ? styles.active : ''}`}
              onClick={() => setBlogExpanded(!blogExpanded)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
              <span>Блог</span>
              <svg
                className={`${styles.arrow} ${blogExpanded ? styles.expanded : ''}`}
                width="12" height="12" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div className={`${styles.groupItems} ${blogExpanded ? styles.expanded : ''}`}>
              <NavLink to="/posts" className={subNavClass} onClick={handleNavClick}>
                <span>Посты</span>
              </NavLink>
              <NavLink to="/comments" className={subNavClass} onClick={handleNavClick}>
                <span>Комментарии</span>
              </NavLink>
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}
