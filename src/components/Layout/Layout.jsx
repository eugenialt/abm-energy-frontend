import BottomBar from '../BottomBar/BottomBar';
import styles from './Layout.module.css';

export default function Layout({ children }) {
  return (
    <div className={styles.mobileAppContainer}>
      <main className={styles.contentArea}>
        {children}
      </main>
      <BottomBar />
    </div>
  );
}