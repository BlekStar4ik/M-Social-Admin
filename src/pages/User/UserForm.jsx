import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getOne, create, update, remove } from '../../api/api';
import Loader from '../../components/Loader/Loader';
import Modal from '../../components/Modal/Modal';
import styles from './UserForm.module.scss';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


function TextField({ label, value, onChange, type = 'text', error }) {
  return (
    <div className={styles.fieldGroup}>
      <label className={styles.label}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Введите данные"
        className={`${styles.input} ${error ? styles.inputError : ''}`}
      />
      {error && <p className={styles.fieldError}>{error}</p>}
    </div>
  );
}

const EMPTY_FORM = {
  name: '',
  username: '',
  email: '',
  website: '',
  phone: '',
  address: { zipcode: '', city: '', street: '' },
  company: { name: '', catchPhrase: '' },
};

/**

 * @param {{ mode: 'create' | 'edit' }} props
 */
export default function UserForm({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEdit = mode === 'edit';

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');


  useEffect(() => {
    if (!isEdit || !id) return;

    getOne('users', id)
      .then((data) => {
        setFormData({
          name: data.name || '',
          username: data.username || '',
          email: data.email || '',
          website: data.website || '',
          phone: data.phone || '',
          address: {
            zipcode: data.address?.zipcode || '',
            city: data.address?.city || '',
            street: data.address?.street || '',
          },
          company: {
            name: data.company?.name || '',
            catchPhrase: data.company?.catchPhrase || '',
          },
        });
      })
      .catch((err) => setFormError(`Не удалось загрузить пользователя: ${err.message}`))
      .finally(() => setLoading(false));
  }, [isEdit, id]);

  if (loading) return <Loader />;

 
  const clearError = (key) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    clearError(field);
  };

  const handleAddressChange = (field, value) => {
    setFormData((prev) => ({ ...prev, address: { ...prev.address, [field]: value } }));
    clearError(`address.${field}`);
  };

  const handleCompanyChange = (field, value) => {
    setFormData((prev) => ({ ...prev, company: { ...prev.company, [field]: value } }));
    clearError(`company.${field}`);
  };

 
  const validate = () => {
    const next = {};

    const required = [
      ['name', formData.name],
      ['username', formData.username],
      ['email', formData.email],
      ['phone', formData.phone],
      ['address.zipcode', formData.address.zipcode],
      ['address.city', formData.address.city],
      ['address.street', formData.address.street],
      ['company.name', formData.company.name],
      ['company.catchPhrase', formData.company.catchPhrase],
    ];

    required.forEach(([key, value]) => {
      if (!String(value ?? '').trim()) next[key] = 'Поле обязательно';
    });

    if (formData.email && !EMAIL_REGEX.test(formData.email)) {
      next.email = 'Неверный формат email';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setFormError('');
    try {
      const result = isEdit
        ? await update('users', id, formData)
        : await create('users', formData);

  
      navigate(`/users/${result.id ?? id}`);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await remove('users', id);
      navigate('/users');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setDeleteModal(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* ── Шапка страницы ── */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/users')}>
          {'<<<'} НАЗАД
        </button>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={() => navigate('/users')}>
            СПИСОК
          </button>
          {isEdit && (
            <>
              <button className={styles.actionBtn} onClick={() => navigate(`/users/${id}`)}>
                ПОСМОТРЕТЬ
              </button>
              <button className={styles.actionBtnDanger} onClick={() => setDeleteModal(true)}>
                УДАЛИТЬ
              </button>
            </>
          )}
        </div>
      </div>

      <h1 className={styles.title}>
        {isEdit ? 'РЕДАКТИРОВАТЬ ПОЛЬЗОВАТЕЛЯ' : 'СОЗДАТЬ ПОЛЬЗОВАТЕЛЯ'}
      </h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        {formError && <p className={styles.formError}>Ошибка: {formError}</p>}

        
        <div className={styles.formGrid}>
          <TextField
            field="name"
            label="ФИО"
            value={formData.name}
            onChange={(v) => handleChange('name', v)}
            error={errors.name}
          />
          <TextField
            field="username"
            label="НИКНЕЙМ"
            value={formData.username}
            onChange={(v) => handleChange('username', v)}
            error={errors.username}
          />
        </div>

        <div className={styles.formGrid}>
          <TextField
            field="email"
            label="EMAIL"
            type="email"
            value={formData.email}
            onChange={(v) => handleChange('email', v)}
            error={errors.email}
          />
          <TextField
            field="website"
            label="ВЕБСАЙТ"
            value={formData.website}
            onChange={(v) => handleChange('website', v)}
            error={errors.website}
          />
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label}>ТЕЛЕФОН</label>
          <input
            type="text"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="Введите данные"
            className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
          />
          {errors.phone && <p className={styles.fieldError}>{errors.phone}</p>}
        </div>

        {/* Адрес */}
        <h2 className={styles.sectionTitle}>Адрес</h2>
        <div className={styles.formGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>ИНДЕКС</label>
            <input
              type="text"
              value={formData.address.zipcode}
              onChange={(e) => handleAddressChange('zipcode', e.target.value)}
              placeholder="Введите данные"
              className={`${styles.input} ${errors['address.zipcode'] ? styles.inputError : ''}`}
            />
            {errors['address.zipcode'] && (
              <p className={styles.fieldError}>{errors['address.zipcode']}</p>
            )}
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>ГОРОД</label>
            <input
              type="text"
              value={formData.address.city}
              onChange={(e) => handleAddressChange('city', e.target.value)}
              placeholder="Введите данные"
              className={`${styles.input} ${errors['address.city'] ? styles.inputError : ''}`}
            />
            {errors['address.city'] && (
              <p className={styles.fieldError}>{errors['address.city']}</p>
            )}
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label}>УЛИЦА</label>
          <input
            type="text"
            value={formData.address.street}
            onChange={(e) => handleAddressChange('street', e.target.value)}
            placeholder="Введите данные"
            className={`${styles.input} ${errors['address.street'] ? styles.inputError : ''}`}
          />
          {errors['address.street'] && (
            <p className={styles.fieldError}>{errors['address.street']}</p>
          )}
        </div>

        
        <h2 className={styles.sectionTitle}>Компания</h2>
        <div className={styles.formGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>НАЗВАНИЕ</label>
            <input
              type="text"
              value={formData.company.name}
              onChange={(e) => handleCompanyChange('name', e.target.value)}
              placeholder="Введите данные"
              className={`${styles.input} ${errors['company.name'] ? styles.inputError : ''}`}
            />
            {errors['company.name'] && (
              <p className={styles.fieldError}>{errors['company.name']}</p>
            )}
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label}>ОПИСАНИЕ (catchPhrase)</label>
          <textarea
            value={formData.company.catchPhrase}
            onChange={(e) => handleCompanyChange('catchPhrase', e.target.value)}
            placeholder="Введите данные"
            className={`${styles.textarea} ${errors['company.catchPhrase'] ? styles.inputError : ''}`}
            rows="3"
          />
          {errors['company.catchPhrase'] && (
            <p className={styles.fieldError}>{errors['company.catchPhrase']}</p>
          )}
        </div>

        <button type="submit" className={styles.submitBtn} disabled={submitting}>
          {submitting ? 'СОХРАНЕНИЕ…' : 'СОХРАНИТЬ ИЗМЕНЕНИЯ >>>'}
        </button>
      </form>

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
