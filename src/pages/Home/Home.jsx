import styles from './Home.module.scss';

export default function Home() {
  return (
    <div className={styles.container}>
      <h1 className={styles.logo}>M-SOCIAL</h1>
      <h2 className={styles.title}>ДОБРО ПОЖАЛОВАТЬ В АДМИН-ПАНЕЛЬ M-SOCIAL!</h2>
      <p className={styles.subtitle}>Используйте боковое меню, чтобы перейти к нужному разделу</p>
    </div>
  );
}
