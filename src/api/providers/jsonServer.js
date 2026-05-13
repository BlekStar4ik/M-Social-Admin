import {
  buildBaseUrl,
  buildListUrl,
  buildResourceUrl,
  buildUploadUrl,
  handleResponse,
  normalizeListResponse,
  normalizeItemResponse,
  normalizeCreateRequest,
  normalizeUpdateRequest,
  normalizeUploadResponse,
} from './jsonServerAdapter.js';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

function getFetchOptions(method, body, options = {}) {
  const init = { method, signal: options.signal };

  if (body !== undefined) {
    init.headers = { 'Content-Type': 'application/json' };
    init.body = JSON.stringify(body);
  }

  return init;
}

async function request(url, init) {
  const response = await fetch(url, init);
  return handleResponse(response);
}

const jsonServerProvider = {
  async getList(resource, params = {}, searchField = 'title', options = {}) {
    const url = buildListUrl(resource, params, searchField);
    const json = await request(url, { method: 'GET', signal: options.signal });
    return normalizeListResponse(json);
  },

  async getOne(resource, id, options = {}) {
    const url = buildResourceUrl(resource, id);
    const json = await request(url, { method: 'GET', signal: options.signal });
    return normalizeItemResponse(json);
  },

  async create(resource, data, options = {}) {
    const url = buildBaseUrl(resource);
    const payload = normalizeCreateRequest(data);
    const json = await request(url, getFetchOptions('POST', payload, options));
    return normalizeItemResponse(json);
  },

  async update(resource, id, data, options = {}) {
    const url = buildResourceUrl(resource, id);
    const payload = normalizeUpdateRequest(data);
    const json = await request(url, getFetchOptions('PUT', payload, options));
    return normalizeItemResponse(json);
  },

  async delete(resource, id, options = {}) {
    const url = buildResourceUrl(resource, id);
    const response = await fetch(url, { method: 'DELETE', signal: options.signal });
    if (!response.ok) {
      throw new Error(`Failed to delete ${resource}/${id}: ${response.status}`);
    }
    return response.json().catch(() => ({}));
  },

  async upload(file, options = {}) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      throw new Error('Недопустимый формат файла. Разрешены: PNG, JPEG, WebP');
    }
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error('Файл слишком большой. Максимальный размер — 5 МБ');
    }

    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(buildUploadUrl(), {
      method: 'POST',
      body: formData,
      signal: options.signal,
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(err.message || 'Ошибка загрузки файла');
    }

    const json = await response.json();
    return normalizeUploadResponse(json);
  },
};

export default jsonServerProvider;
