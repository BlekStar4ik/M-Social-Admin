import { API_BASE_URL, UPLOAD_PATH } from '../config.js';

function buildUrl(resource, id) {
  return `${API_BASE_URL}/${resource}${id ? `/${id}` : ''}`;
}

function buildListUrl(resource, params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    query.append(key, value);
  });
  const queryString = query.toString();
  return `${API_BASE_URL}/${resource}${queryString ? `?${queryString}` : ''}`;
}

function handleResponse(response) {
  if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

function getFetchOptions(method, body, options = {}) {
  const init = { method, signal: options.signal };
  if (body !== undefined) {
    init.headers = { 'Content-Type': 'application/json' };
    init.body = JSON.stringify(body);
  }
  return init;
}

const prodApiProvider = {
  async getList(resource, params = {}, searchField = 'title', options = {}) {
    const url = buildListUrl(resource, params);
    const response = await fetch(url, { method: 'GET', signal: options.signal });
    const data = await handleResponse(response);
    const totalCount = Number(response.headers.get('X-Total-Count')) || (Array.isArray(data) ? data.length : 1);
    return {
      data: Array.isArray(data) ? data : [data],
      totalCount,
    };
  },

  async getOne(resource, id, options = {}) {
    const url = buildUrl(resource, id);
    const response = await fetch(url, { method: 'GET', signal: options.signal });
    return handleResponse(response);
  },

  async create(resource, data, options = {}) {
    const url = buildUrl(resource);
    const response = await fetch(url, getFetchOptions('POST', data, options));
    return handleResponse(response);
  },

  async update(resource, id, data, options = {}) {
    const url = buildUrl(resource, id);
    const response = await fetch(url, getFetchOptions('PUT', data, options));
    return handleResponse(response);
  },

  async delete(resource, id, options = {}) {
    const url = buildUrl(resource, id);
    const response = await fetch(url, { method: 'DELETE', signal: options.signal });
    if (!response.ok) {
      throw new Error(`Failed to delete ${resource}/${id}: ${response.status}`);
    }
    return response.json().catch(() => ({}));
  },

  async upload(file, options = {}) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await fetch(`${API_BASE_URL}${UPLOAD_PATH}`, {
      method: 'POST',
      body: formData,
      signal: options.signal,
    });
    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(err.message || 'Ошибка загрузки файла');
    }
    return response.json();
  },
};

export default prodApiProvider;
