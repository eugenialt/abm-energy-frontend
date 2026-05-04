import { NavLink } from 'react-router-dom';
import { Home, Map as MapIcon, User } from 'lucide-react';
import styles from './BottomBar.module.css';

const NAV_ITEMS = [
  { path: '/', Icon: Home },
  { path: '/map', Icon: MapIcon },
  { path: '/account', Icon: User },
];

const getNavClass = ({ isActive }) => 
  isActive ? `${styles.navItem} ${styles.active}` : styles.navItem;

export default function BottomBar() {
  return (
    <div className={styles.barWrapper}>
      <nav className={styles.glassBar}>
        {NAV_ITEMS.map(({ path, Icon }) => (
          <NavLink key={path} to={path} className={getNavClass}>
            <Icon size={24} strokeWidth={2.5} />
          </NavLink>
        ))}
      </nav>
    </div>
  );
}