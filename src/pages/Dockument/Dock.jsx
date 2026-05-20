import styles from './Dock.module.css';

export default function Dock() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Аккаунт</h1>
      <p className={styles.description}>Настройки профиля</p>
    </div>
  );
}