import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import styles from './Header.module.scss';


function MoonIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}


function SunIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}


function UserIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

/**
 * 
 *
 * @param {object} props
 * @param {boolean} props.isMobile - мобильный режим (кнопка гамбургера)
 * @param {boolean} props.sidebarOpen
 * @param {Function} props.onToggleSidebar
 * @param {boolean} props.isLoginPage - скрывает кнопку аккаунта на странице логина
 */
export default function Header({ isMobile, sidebarOpen, onToggleSidebar, isLoginPage }) {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <span className={styles.logo}>M-SOCIAL</span>
      </div>

      <div className={styles.right}>
        {isMobile ? (
          <button className={styles.menuBtn} onClick={onToggleSidebar} aria-label="Меню">
            {sidebarOpen ? 'ЗАКРЫТЬ' : 'МЕНЮ'}
          </button>
        ) : (
          <>
            <button className={styles.themeBtn} onClick={toggleTheme} aria-label="Переключить тему">
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>

            {!isLoginPage && (
              <div className={styles.accountWrapper}>
                <button className={styles.adminBtn} aria-label="Аккаунт">
                  <UserIcon />
                </button>
                <div className={styles.accountMenu}>
                  <button className={styles.accountMenuItem} onClick={() => navigate('/login')}>
                    Выйти
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </header>
  );
}
