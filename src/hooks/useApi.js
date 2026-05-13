import { useState, useEffect, useCallback } from 'react';
import dataProvider from '../api/api';

/**

 *
 * @param {string} resource
 * @param {object} params
 * @param {string} [searchField]  поле для полнотекстового поиска (из config.searchField)
 * @returns {{ data: any[], totalCount: number, loading: boolean, error: string|null, reload: Function }}
 */
export function useFetchList(resource, params, searchField = 'title') {
  const [data, setData] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const load = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const result = await dataProvider.getList(resource, JSON.parse(paramsKey), searchField, { signal });
        if (!signal?.aborted) {
          setData(result.data);
          setTotalCount(result.totalCount);
        }
      } catch (err) {
        if (!signal?.aborted) {
          setError(err.message);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [resource, paramsKey, searchField]
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const reload = useCallback(() => load(), [load]);

  return { data, totalCount, loading, error, reload };
}


export function useFetchOne(resource, id) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    dataProvider
      .getOne(resource, id, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [resource, id]);

  return { data, loading, error };
}
