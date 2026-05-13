import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RESOURCES, RESOURCE_FORM_LABELS } from '../../api/resources';
import { create, update, getOne, getList, remove, upload } from '../../api/api';
import Loader from '../../components/Loader/Loader';
import Modal from '../../components/Modal/Modal';
import styles from './ResourceForm.module.scss';


const FORM_CONFIGS = {
  posts: {
    sections: [
      {
        fields: [
          {
            key: 'userId',
            label: 'ВЫБЕРИТЕ АВТОРА',
            type: 'reference',
            resource: 'users',
            placeholder: 'Автор',
          },
        ],
      },
      {
        fields: [{ key: 'title', label: 'ЗАГОЛОВОК', type: 'text', placeholder: 'Введите данные' }],
      },
      {
        fields: [
          { key: 'body', label: 'ТЕКСТ ПОСТА', type: 'textarea', placeholder: 'Введите данные' },
        ],
      },
    ],
  },
  comments: {
    sections: [
      {
        fields: [
          {
            key: 'postId',
            label: 'ВЫБЕРИТЕ ПОСТ',
            type: 'reference',
            resource: 'posts',
            placeholder: 'Пост',
          },
        ],
      },
      {
        fields: [
          { key: 'email', label: 'EMAIL АВТОРА', type: 'email', placeholder: 'Введите данные' },
        ],
      },
      {
        fields: [
          {
            key: 'body',
            label: 'ТЕКСТ КОММЕНТАРИЯ',
            type: 'textarea',
            placeholder: 'Введите данные',
          },
        ],
      },
    ],
  },
  albums: {
    sections: [
      {
        fields: [
          {
            key: 'userId',
            label: 'ВЫБЕРИТЕ ВЛАДЕЛЬЦА',
            type: 'reference',
            resource: 'users',
            placeholder: 'Владелец',
          },
        ],
      },
      {
        fields: [{ key: 'title', label: 'НАЗВАНИЕ', type: 'text', placeholder: 'Введите данные' }],
      },
    ],
  },
  photos: {
    sections: [
      {
        row: true,
        fields: [
          { key: 'title', label: 'НАЗВАНИЕ', type: 'text', placeholder: 'Введите данные' },
          {
            key: 'albumId',
            label: 'ВЫБЕРИТЕ АЛЬБОМ',
            type: 'reference',
            resource: 'albums',
            placeholder: 'Альбом',
          },
        ],
      },
      {
        fields: [
          {
            key: 'image',
            label: 'ИЗОБРАЖЕНИЕ',
            type: 'image',
            placeholder: 'ПЕРЕТАЩИТЕ СЮДА ИЛИ НАЖМИТЕ ДЛЯ ВЫБОРА',
          },
        ],
      },
    ],
  },
  todos: {
    sections: [
      {
        fields: [
          {
            key: 'userId',
            label: 'ВЫБЕРИТЕ АВТОРА',
            type: 'reference',
            resource: 'users',
            placeholder: 'Автор',
          },
        ],
      },
      { fields: [{ key: 'completed', label: 'ВЫПОЛНЕНА', type: 'boolean' }] },
      { fields: [{ key: 'title', label: 'ТЕКСТ', type: 'text', placeholder: 'Введите данные' }] },
    ],
  },
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];


function validateImageFile(file) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Можно загрузить только png/jpeg/webp';
  if (file.size > MAX_IMAGE_SIZE) return 'Максимальный размер файла: 5 МБ';
  return '';
}

export default function ResourceForm() {
  const { resource, id } = useParams();
  const navigate = useNavigate();

  const config = RESOURCES[resource];
  const formConfig = FORM_CONFIGS[resource];
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [deleteModal, setDeleteModal] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [refOptions, setRefOptions] = useState({});

  const fileInputRef = useRef(null);

  // ── Загрузка данных для редактирования ──────────────────────────────────
  useEffect(() => {
    if (!isEdit || !config) return;

    getOne(resource, id)
      .then((data) => {
        const initial = {};
        config.fields.forEach((f) => {
          if (f.type === 'object' && f.subfields) {
            f.subfields.forEach((sf) => {
              initial[`${f.key}.${sf.key}`] = data[f.key]?.[sf.key] ?? '';
            });
          } else {
            initial[f.key] = data[f.key] ?? '';
          }
        });
        setFormData(initial);
        if (data.thumbnailUrl) setImagePreview(data.thumbnailUrl);
      })
      .catch((err) => setFormError(`Не удалось загрузить запись: ${err.message}`))
      .finally(() => setLoading(false));
  }, [isEdit, resource, id, config]);

  // ── Загрузка вариантов для reference-полей (select) ────────────────────
  useEffect(() => {
    if (!formConfig) return;

    const allFields = formConfig.sections.flatMap((s) => s.fields);
    const refFields = allFields.filter((f) => f.type === 'reference');

    refFields.forEach((f) => {
      getList(f.resource, { _limit: 200 })
        .then((res) => setRefOptions((prev) => ({ ...prev, [f.key]: res.data })))
        .catch(() => { });
    });
  }, [formConfig]);

  if (!config || !formConfig) {
    return (
      <div className={styles.error}>Ресурс «{resource}» не найден или не поддерживает форму</div>
    );
  }
  if (loading) return <Loader />;

  // ── Обработчики полей ───────────────────────────────────────────────────
  const clearError = (key) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    clearError(key);
  };

  const handleImageFile = async (file) => {
    if (!file) return;

    const imageError = validateImageFile(file);
    if (imageError) {
      setErrors((prev) => ({ ...prev, image: imageError }));
      return;
    }

    setImageUploading(true);
    try {
      const result = await upload(file);
      setImagePreview(result.base64);
      setFormData((prev) => ({
        ...prev,
        image: result.base64,
        url: result.url,
        thumbnailUrl: result.base64,
      }));
      clearError('image');
    } catch (err) {
      setErrors((prev) => ({ ...prev, image: err.message }));
    } finally {
      setImageUploading(false);
    }
  };

  const handleImageChange = (e) => handleImageFile(e.target.files?.[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleImageFile(e.dataTransfer.files?.[0]);
  };

  // ── Валидация ───────────────────────────────────────────────────────────
  const validateForm = () => {
    const nextErrors = {};

    config.fields.forEach((field) => {
      if (field.key === 'id' || field.type === 'boolean') return;

      if (field.type === 'object' && field.subfields) {
        field.subfields.forEach((sf) => {
          const key = `${field.key}.${sf.key}`;
          if (!String(formData[key] ?? '').trim()) {
            nextErrors[key] = 'Поле обязательно';
          }
        });
        return;
      }

      if (field.type === 'image') {
        if (!isEdit && !formData.image && !imagePreview) {
          nextErrors.image = 'Изображение обязательно';
        }
        return;
      }

      const value = formData[field.key];
      if (!String(value ?? '').trim()) {
        nextErrors[field.key] = 'Поле обязательно';
        return;
      }

      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        nextErrors[field.key] = 'Неверный формат email';
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // ── Отправка формы ──────────────────────────────────────────────────────
  const buildPayload = () => {
    const payload = {};
    config.fields.forEach((f) => {
      if (f.key === 'id') return;

      if (f.type === 'object' && f.subfields) {
        payload[f.key] = {};
        f.subfields.forEach((sf) => {
          payload[f.key][sf.key] = formData[`${f.key}.${sf.key}`] ?? '';
        });
      } else if (f.type === 'reference' || f.type === 'number') {
        payload[f.key] = formData[f.key] ? Number(formData[f.key]) : null;
      } else if (f.type === 'boolean') {
        payload[f.key] = formData[f.key] === true || formData[f.key] === 'true';
      } else if (f.type === 'image') {
        if (formData.image) {
          payload.url = formData.image;
          payload.thumbnailUrl = formData.image;
        }
      } else if (f.type !== 'thumbnail') {
        payload[f.key] = formData[f.key] ?? '';
      }
    });
    return payload;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setFormError('');
    try {
      const payload = buildPayload();
      const result = isEdit
        ? await update(resource, id, payload)
        : await create(resource, payload);


      navigate(`/${resource}/${result.id ?? id}`);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await remove(resource, id);
      navigate(`/${resource}`);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setDeleteModal(false);
    }
  };

 
  const renderField = (field) => {
    const value = formData[field.key] ?? '';

    if (field.type === 'reference') {
      return (
        <div key={field.key} className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>{field.label}</label>
          <select
            value={value}
            onChange={(e) => handleChange(field.key, e.target.value)}
            className={`${styles.select} ${errors[field.key] ? styles.inputError : ''}`}
          >
            <option value="">{field.placeholder}</option>
            {(refOptions[field.key] || []).map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name || opt.title || opt.username || `#${opt.id}`}
              </option>
            ))}
          </select>
          {errors[field.key] && <p className={styles.fieldError}>{errors[field.key]}</p>}
        </div>
      );
    }

    if (field.type === 'boolean') {
      return (
        <div key={field.key} className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>{field.label}</label>
          <div className={styles.checkboxWrap}>
            <input
              type="checkbox"
              checked={value === true || value === 'true'}
              onChange={(e) => handleChange(field.key, e.target.checked)}
              className={styles.checkbox}
              id={`field-${field.key}`}
            />
            <label htmlFor={`field-${field.key}`} className={styles.checkboxLabel}>
              Выполнена
            </label>
          </div>
        </div>
      );
    }

    if (field.type === 'image') {
      return (
        <div key={field.key} className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>{field.label}</label>
          <div
            className={`${styles.imageUpload} ${dragActive ? styles.dragActive : ''} ${imageUploading ? styles.imageUploading : ''}`}
            onDrop={handleDrop}
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onClick={() => !imageUploading && fileInputRef.current?.click()}
          >
            {imageUploading ? (
              <span className={styles.dropHint}>Загрузка…</span>
            ) : (
              <span className={styles.dropHint}>{field.placeholder}</span>
            )}
            {imagePreview && !imageUploading && (
              <img src={imagePreview} alt="Preview" className={styles.preview} />
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              className={styles.fileInput}
              disabled={imageUploading}
            />
          </div>
          {errors.image && <p className={styles.fieldError}>{errors.image}</p>}
        </div>
      );
    }

    if (field.type === 'textarea') {
      return (
        <div key={field.key} className={styles.fieldGroup}>
          <label className={styles.fieldLabel}>{field.label}</label>
          <textarea
            value={value}
            onChange={(e) => handleChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            className={`${styles.textarea} ${errors[field.key] ? styles.inputError : ''}`}
            rows={6}
          />
          {errors[field.key] && <p className={styles.fieldError}>{errors[field.key]}</p>}
        </div>
      );
    }

    return (
      <div key={field.key} className={styles.fieldGroup}>
        <label className={styles.fieldLabel}>{field.label}</label>
        <input
          type={field.type === 'email' ? 'email' : 'text'}
          value={value}
          onChange={(e) => handleChange(field.key, e.target.value)}
          placeholder={field.placeholder}
          className={`${styles.input} ${errors[field.key] ? styles.inputError : ''}`}
        />
        {errors[field.key] && <p className={styles.fieldError}>{errors[field.key]}</p>}
      </div>
    );
  };

  const resourceLabel = RESOURCE_FORM_LABELS[resource] || resource.toUpperCase();

  return (
    <div className={styles.container}>
      {/* ── Шапка страницы ── */}
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>
          {'<<<'} НАЗАД
        </button>
        <div className={styles.actions}>
          <button className={styles.actionLink} onClick={() => navigate(`/${resource}`)}>
            СПИСОК
          </button>
          {isEdit && (
            <>
              <button className={styles.actionLink} onClick={() => navigate(`/${resource}/${id}`)}>
                ПОСМОТРЕТЬ
              </button>
              <button className={styles.actionLinkDanger} onClick={() => setDeleteModal(true)}>
                УДАЛИТЬ
              </button>
            </>
          )}
        </div>
      </div>

      <h1 className={styles.title}>
        {isEdit ? 'РЕДАКТИРОВАТЬ' : 'СОЗДАТЬ'} {resourceLabel}
      </h1>

      <form className={styles.form} onSubmit={handleSubmit}>
        {formError && <p className={styles.formError}>Ошибка: {formError}</p>}

        {formConfig.sections.map((section, idx) => (
          <div key={idx} className={section.row ? styles.rowSection : styles.section}>
            {section.fields.map((field) => renderField(field))}
          </div>
        ))}

        <div className={styles.formActions}>
          <button type="submit" className={styles.submitBtn} disabled={submitting}>
            {submitting ? 'СОХРАНЕНИЕ…' : `СОХРАНИТЬ ИЗМЕНЕНИЯ >>>`}
          </button>
        </div>
      </form>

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
