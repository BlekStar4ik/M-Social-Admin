import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { RESOURCES, RESOURCE_VIEW_TITLES } from '../../api/resources';
import { remove, getOne } from '../../api/api';
import { useFetchOne } from '../../hooks/useApi';
import Loader from '../../components/Loader/Loader';
import Modal from '../../components/Modal/Modal';
import styles from './ResourceView.module.scss';


function useRefNames(data, fields) {
  const [refNames, setRefNames] = useState({});

  useEffect(() => {
    if (!data) return;
    const refFields = fields.filter((f) => f.type === 'reference');
    refFields.forEach((f) => {
      const refId = data[f.key];
      if (refId === undefined || refId === null) return;
      getOne(f.resource, refId)
        .then((res) => {
          const name = res[f.displayField] || res.name || res.title || res.username || `#${refId}`;
          setRefNames((prev) => ({ ...prev, [f.key]: name }));
        })
        .catch(() => {
          // Запись не найдена — показываем ID
          setRefNames((prev) => ({ ...prev, [f.key]: String(refId) }));
        });
    });
  }, [data, fields]);

  return refNames;
}


function formatAddress(address) {
  if (!address) return '—';
  const { suite = '', street = '', city = '', zipcode = '' } = address;
  return [suite, `${street} st.`, city, zipcode].filter(Boolean).join(', ');
}

export default function ResourceView() {
  const { resource, id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const config = RESOURCES[resource];
  const { data, loading, error } = useFetchOne(resource, id);
  const [deleteModal, setDeleteModal] = useState(false);

  // Берём поля для просмотра из конфига, исключая объектные (рендерятся отдельно)
  const viewFieldKeys = config?.viewFields ?? [];
  const fields = viewFieldKeys.flatMap((key) => {
    const field = config.fields.find((f) => f.key === key);
    return field ? [field] : [];
  });

  const refNames = useRefNames(data, fields);

  if (!config) return <div className={styles.error}>Ресурс «{resource}» не найден</div>;
  if (loading) return <Loader />;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!data) return <div className={styles.error}>Запись не найдена</div>;

  const handleDelete = async () => {
    try {
      await remove(resource, id);
      navigate(`/${resource}`);
    } catch (err) {
      alert(`Удаление не удалось: ${err.message}`);
    }
  };

  const renderValue = (field) => {
    const value = data[field.key];

    if (value === null || value === undefined) return '—';

    switch (field.type) {
      case 'reference': {
        const name = refNames[field.key] || `#${value}`;
        return (
          <Link to={`/${field.resource}/${value}`} className={styles.link}>
            {name}
          </Link>
        );
      }
      case 'email':
        return (
          <a href={`mailto:${value}`} className={styles.link}>
            {value}
          </a>
        );
      case 'url':
        return (
          <a
            href={value.startsWith('http') ? value : `https://${value}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            {value}
          </a>
        );
      case 'boolean':
        return value ? (
          <span className={styles.checkmark}>&#10003;</span>
        ) : (
          <span className={styles.cross}>&#10007;</span>
        );
      case 'textarea':
        return <p className={styles.textBlock}>{value}</p>;
      case 'thumbnail':
        return <img src={value} alt="" className={styles.thumbnail} />;
      case 'image':
        return <img src={value} alt="" className={styles.image} />;
      case 'object':
        // Объектные поля: address и company
        if (field.key === 'address') return formatAddress(data.address);
        if (field.key === 'company') {
          const co = data.company;
          if (!co) return '—';
          return (
            <span>
              {co.name}
              {co.catchPhrase ? ` — ${co.catchPhrase}` : ''}
            </span>
          );
        }
        return JSON.stringify(value);
      default:
        return String(value);
    }
  };

  const viewTitle = RESOURCE_VIEW_TITLES[resource] || resource.toUpperCase();

  return (
    <div className={styles.container}>
      {/* ── Шапка страницы ── */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate(`/${resource}`)}>
          {'<<<'} НАЗАД
        </button>
        <div className={styles.actions}>
          <button className={styles.actionLink} onClick={() => navigate(`/${resource}`)}>
            СПИСОК
          </button>
          <button className={styles.actionLink} onClick={() => navigate(`/${resource}/${id}/edit`)}>
            РЕДАКТИРОВАТЬ
          </button>
          <button className={styles.actionLinkDanger} onClick={() => setDeleteModal(true)}>
            УДАЛИТЬ
          </button>
        </div>
      </div>

      <h1 className={styles.title}>ПРОСМОТР {viewTitle}</h1>

     
      {resource === 'users' && (
        <div className={styles.tabs}>
          {[
            { label: 'ПОСТЫ',   path: `/posts?userId=${id}`,   match: '/posts'  },
            { label: 'АЛЬБОМЫ', path: `/albums?userId=${id}`,  match: '/albums' },
            { label: 'ЗАДАЧИ',  path: `/todos?userId=${id}`,   match: '/todos'  },
          ].map(({ label, path, match }) => (
            <button
              key={label}
              className={`${styles.tab} ${location.pathname === match ? styles.tabActive : ''}`}
              onClick={() => navigate(path)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      
      <div className={styles.details}>
        {fields.map((field) => (
          <div key={field.key} className={styles.fieldRow}>
            <span className={styles.fieldLabel}>{field.label}:</span>
            <span className={styles.fieldValue}>{renderValue(field)}</span>
          </div>
        ))}
      </div>

      <Modal
        open={deleteModal}
        title="Подтверждение удаления"
        message="Вы хотите удалить объект?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal(false)}
      />
    </div>
  );
}
