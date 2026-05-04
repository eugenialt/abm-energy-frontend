import styles from './Map.module.css';

export default function Map() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Карта сети</h1>
      <p className={styles.description}>Здесь будет визуализация</p>
    </div>
  );
}