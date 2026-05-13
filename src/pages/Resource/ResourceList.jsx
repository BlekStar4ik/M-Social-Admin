import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { RESOURCES, RESOURCE_PAGE_TITLES } from '../../api/resources';
import { remove, getOne } from '../../api/api';
import { useFetchList } from '../../hooks/useApi';
import Pagination from '../../components/Pagination/Pagination';
import Loader from '../../components/Loader/Loader';
import Modal from '../../components/Modal/Modal';
import styles from './ResourceList.module.scss';


function useRefNames(data, config) {
  const [refNames, setRefNames] = useState({});

  useEffect(() => {
    if (!config || !data?.length) return;

    const refFields = config.fields.filter((f) => f.type === 'reference');
    if (!refFields.length) return;

    const newNames = {};
    const promises = [];

    refFields.forEach((f) => {
      const uniqueIds = [...new Set(data.map((item) => item[f.key]).filter(Boolean))];
      uniqueIds.forEach((id) => {
        const cacheKey = `${f.resource}_${id}`;
        promises.push(
          getOne(f.resource, id)
            .then((res) => {
              newNames[cacheKey] = res[f.displayField] || res.name || res.title || `#${id}`;
            })
            .catch(() => {
              newNames[cacheKey] = `#${id}`;
            })
        );
      });
    });

    Promise.all(promises).then(() => setRefNames((prev) => ({ ...prev, ...newNames })));
  }, [data, config]);

  return refNames;
}

export default function ResourceList({ resource: resourceProp }) {
  const { resource: resourceParam } = useParams();
  const resource = resourceProp || resourceParam;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const config = RESOURCES[resource];


  const page = parseInt(searchParams.get('_page') || '1', 10);
  const limit = parseInt(searchParams.get('_limit') || '10', 10);
  const search = searchParams.get('q') || '';
  const sort = searchParams.get('_sort') || 'id';
  const order = searchParams.get('_order') || 'asc';

  const filterValue = config?.filterKey ? searchParams.get(config.filterKey) || '' : '';

  const [searchInput, setSearchInput] = useState(search);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null });
  const [filterOpen, setFilterOpen] = useState(false);


  const params = useMemo(
    () => ({
      _page: page,
      _limit: limit,
      _sort: sort,
      _order: order,
      ...(search && { q: search }),
      ...(filterValue && config?.filterKey && { [config.filterKey]: filterValue }),
    }),
    [page, limit, sort, order, search, filterValue, config]
  );

  const { data, totalCount, loading, error, reload } = useFetchList(resource, params, config.searchField || 'title');
  const totalPages = Math.ceil(totalCount / limit);
  const refNames = useRefNames(data, config);


  if (!config) {
    return (
      <div className={styles.empty}>
        <h2 className={styles.emptyTitle}>РАЗДЕЛ НЕ НАЙДЕН</h2>
        <p className={styles.emptyText}>Ресурс «{resource}» не существует.</p>
      </div>
    );
  }


  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '' || value === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateParams({ q: searchInput || null, _page: '1' });
  };

  const handleDelete = async () => {
    try {
      await remove(resource, deleteModal.id);
      setDeleteModal({ open: false, id: null });
      reload();
    } catch (err) {
      alert(`Удаление не удалось: ${err.message}`);
    }
  };

  const handleFilterChange = (value) => {
    updateParams({ [config.filterKey]: value || null, _page: '1' });
    setFilterOpen(false);
  };

 
  const renderCell = (item, fieldKey) => {
    const field = config.fields.find((f) => f.key === fieldKey);
    const value = item[fieldKey];

    if (field?.type === 'reference') {
      const name = refNames[`${field.resource}_${value}`] || `#${value}`;
      return (
        <Link to={`/${field.resource}/${value}`} className={styles.link}>
          {name}
        </Link>
      );
    }
    if (field?.type === 'thumbnail') {
      return <img src={value} alt="" className={styles.thumbnail} />;
    }
    if (field?.type === 'boolean') {
      return value ? (
        <span className={styles.checkmark}>&#10003;</span>
      ) : (
        <span className={styles.cross}>&#10007;</span>
      );
    }
    if (field?.type === 'email') {
      return (
        <a href={`mailto:${value}`} className={styles.link}>
          {value}
        </a>
      );
    }
    if (fieldKey === 'title' || fieldKey === 'body') {
      return <span className={styles.truncated}>{value}</span>;
    }
    return value ?? '—';
  };


  const columns = config.tableColumns || ['id', 'title'];
  const columnHeaders = columns.map((key) => {
    const field = config.fields.find((f) => f.key === key);
    return field?.label?.toUpperCase() ?? key.toUpperCase();
  });

  const pageTitle = RESOURCE_PAGE_TITLES[resource] || resource.toUpperCase();

  return (
    <div className={styles.container}>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{pageTitle}</h1>
      </div>

      {/* ── Панель инструментов: создать + фильтр + поиск ── */}
      <div className={styles.toolbar}>
        {config.filterKey && (
          <div className={styles.filterWrapper}>
            <button
              className={`${styles.filterBtn} ${filterValue ? styles.filterActive : ''}`}
              onClick={() => setFilterOpen((prev) => !prev)}
            >
              {config.filterLabel || 'ФИЛЬТР'}
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {filterOpen && (
              <div className={styles.filterDropdown}>
                <input
                  type="number"
                  placeholder="ID"
                  value={filterValue}
                  onChange={(e) => handleFilterChange(e.target.value)}
                  className={styles.filterInput}
                  autoFocus
                />
                {filterValue && (
                  <button className={styles.filterClear} onClick={() => handleFilterChange('')}>
                    ✕
                  </button>
                )}
              </div>
            )}

            {filterValue && !filterOpen && (
              <button
                className={styles.filterClearInline}
                onClick={() => handleFilterChange('')}
                title="Сбросить фильтр"
              >
                ✕
              </button>
            )}
          </div>
        )}

        <button className={styles.createBtn} onClick={() => navigate(`/${resource}/create`)}>
          + СОЗДАТЬ
        </button>

        <form className={styles.searchForm} onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Поиск"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className={styles.searchInput}
          />
        </form>
      </div>

      
      {loading ? (
        <Loader />
      ) : error ? (
        <div className={styles.error}>
          <p>Не удалось загрузить список: {error}</p>
        </div>
      ) : data.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>{pageTitle}</h2>
          <p className={styles.emptyText}>Записей не найдено :(</p>
        </div>
      ) : (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  {columnHeaders.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                  <th className={styles.actionsHeader}>ДЕЙСТВИЯ</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item) => (
                  <tr
                    key={item.id}
                    className={styles.row}
                    onClick={() => navigate(`/${resource}/${item.id}`)}
                  >
                    {columns.map((col) => (
                      <td
                        key={col}
                        className={
                          col === 'id'
                            ? styles.idCell
                            : col === 'title' || col === 'body'
                              ? styles.textCell
                              : ''
                        }
                        onClick={
                          col !== 'id' &&
                          config.fields.find((f) => f.key === col)?.type === 'reference'
                            ? (e) => e.stopPropagation()
                            : undefined
                        }
                      >
                        {renderCell(item, col)}
                      </td>
                    ))}
                    <td className={styles.actionsCell} onClick={(e) => e.stopPropagation()}>
                      <div className={styles.actions}>
                        <button
                          className={styles.iconBtn}
                          onClick={() => navigate(`/${resource}/${item.id}/edit`)}
                          title="Редактировать"
                        >
                          
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button
                          className={styles.iconBtn}
                          onClick={() => setDeleteModal({ open: true, id: item.id })}
                          title="Удалить"
                        >
                          
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={(p) => updateParams({ _page: p })}
            limit={limit}
            onLimitChange={(l) => updateParams({ _limit: l, _page: '1' })}
          />
        </>
      )}

      <Modal
        open={deleteModal.open}
        title="Подтверждение удаления"
        message="Вы хотите удалить объект?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, id: null })}
      />
    </div>
  );
}
