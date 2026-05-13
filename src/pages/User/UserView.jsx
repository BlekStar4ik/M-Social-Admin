import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { remove } from '../../api/api';
import { useFetchOne } from '../../hooks/useApi';
import Loader from '../../components/Loader/Loader';
import Modal from '../../components/Modal/Modal';
import styles from './UserView.module.scss';


function formatAddress(address) {
  if (!address) return '—';
  const { suite = '', street = '', city = '', zipcode = '' } = address;
  return [suite, `${street} st.`, city, zipcode].filter(Boolean).join(', ');
}

export default function UserView() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: user, loading, error } = useFetchOne('users', id);
  const [deleteModal, setDeleteModal] = useState(false);

  if (loading) return <Loader />;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!user) return <div className={styles.error}>Пользователь не найден</div>;

  const handleDelete = async () => {
    try {
      await remove('users', id);
      navigate('/users');
    } catch (err) {
      alert(`Удаление не удалось: ${err.message}`);
    } finally {
      setDeleteModal(false);
    }
  };

  return (
    <div className={styles.container}>
      
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/users')}>
          {'<<<'} НАЗАД
        </button>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={() => navigate('/users')}>
            СПИСОК
          </button>
          <button className={styles.actionBtn} onClick={() => navigate(`/users/${id}/edit`)}>
            РЕДАКТИРОВАТЬ
          </button>
          <button className={styles.actionBtnDanger} onClick={() => setDeleteModal(true)}>
            УДАЛИТЬ
          </button>
        </div>
      </div>

      <h1 className={styles.title}>ПРОСМОТР ПОЛЬЗОВАТЕЛЯ</h1>

      
      <div className={styles.tabs}>
        <button className={styles.tab} onClick={() => navigate(`/posts?userId=${id}`)}>
          ПОСТЫ
        </button>
        <button className={styles.tab} onClick={() => navigate(`/albums?userId=${id}`)}>
          АЛЬБОМЫ
        </button>
        <button className={styles.tab} onClick={() => navigate(`/todos?userId=${id}`)}>
          ЗАДАЧИ
        </button>
      </div>

     
      <div className={styles.infoTable}>
        <InfoRow label="id" value={user.id} />
        <InfoRow label="ФИО" value={user.name} />
        <InfoRow label="Никнейм" value={user.username} />
        <InfoRow
          label="E-mail"
          value={
            <a href={`mailto:${user.email}`} className={styles.link}>
              {user.email}
            </a>
          }
        />
        <InfoRow label="Телефон" value={user.phone} />
        <InfoRow label="Адрес" value={formatAddress(user.address)} />
        <InfoRow label="Название компании" value={user.company?.name || '—'} />
        <InfoRow
          label="Веб-сайт"
          value={
            user.website ? (
              <a
                href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                {user.website}
              </a>
            ) : (
              '—'
            )
          }
        />
      </div>

      <Modal
        open={deleteModal}
        title="Подтверждение удаления"
        message="Вы хотите удалить этого пользователя?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal(false)}
      />
    </div>
  );
}


function InfoRow({ label, value }) {
  return (
    <div className={styles.infoRow}>
      <div className={styles.infoLabel}>{label}:</div>
      <div className={styles.infoValue}>{value ?? '—'}</div>
    </div>
  );
}
