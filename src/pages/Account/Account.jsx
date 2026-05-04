import styles from './Account.module.css';

export default function Account() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Аккаунт</h1>
      <p className={styles.description}>Настройки профиля</p>
    </div>
  );
}