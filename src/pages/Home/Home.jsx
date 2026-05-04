import styles from './Home.module.css';

export default function Home() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Главная</h1>
      <p className={styles.description}>Добро пожаловать в симуляцию</p>
    </div>
  );
}