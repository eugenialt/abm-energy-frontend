import { NavLink } from 'react-router-dom';
// ДОБАВЛЕНО: Теперь импортируем все необходимые иконки: Compass и Bookmark
import { Home, Compass, Bookmark, User } from 'lucide-react';
import styles from './BottomBar.module.css';

// Обновленный список навигации, соответствующий референсу
const NAV_ITEMS = [
  { path: '/',        Icon: Home,     label: 'Home'    },
  { path: '/map', Icon: Compass,  label: 'Map' }, 
  { path: '/dock', Icon: User,     label: 'Dock' },
];

const getMobileClass = ({ isActive }) =>
  isActive ? `${styles.navItem} ${styles.active}` : styles.navItem;

const getDesktopClass = ({ isActive }) =>
  isActive ? `${styles.navLink} ${styles.active}` : styles.navLink;

export default function BottomBar() {
  return (
    <>
      {/* ── Desktop top navigation ── */}
      <div className={styles.topbarWrapper}>
        <nav className={styles.glassBar}>
          <NavLink to="/" className={styles.logo}>
            <div className={styles.logoDot} />
            ABM4
          </NavLink>

          <div className={styles.links}>
            {NAV_ITEMS.map(({ path, label }) => (
              <NavLink key={path} to={path} className={getDesktopClass}>
                {label}
              </NavLink>
            ))}
          </div>


         {/* <NavLink to="/networkboard" className={styles.cta}>
            Get Started →
          </NavLink> */}
        </nav>
      </div> 

      {/* ── Mobile bottom navigation ── */}
      <div className={styles.barWrapper}>
        <nav className={styles.mobileBar}>
          {NAV_ITEMS.map(({ path, Icon, label }) => (
            <NavLink 
              key={path} 
              to={path} 
              className={({ isActive }) => 
                isActive ? `${styles.navItem} ${styles.active}` : styles.navItem
              }
            >
              {/* Обертка защищает иконку от исчезновения */}
              <div className={styles.iconWrapper}>
                <Icon size={22} strokeWidth={2.5} />
              </div>
              <span className={styles.navText}>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
}