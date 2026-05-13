import styles from './Modal.module.scss';

/**
 * 
 *
 * @param {object}   props
 * @param {boolean}  props.open       - видимость модалки
 * @param {string}   props.title      - заголовок
 * @param {string}   props.message    - текст подтверждения
 * @param {Function} props.onConfirm  - callback при подтверждении
 * @param {Function} props.onCancel   - callback при отмене
 */
export default function Modal({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={onCancel}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.message}>{message}</p>
        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onCancel}>
            Нет, отменить
          </button>
          <button className={styles.confirmBtn} onClick={onConfirm}>
            Да, удалить
          </button>
        </div>
      </div>
    </div>
  );
}
