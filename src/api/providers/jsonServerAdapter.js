import { API_BASE_URL, UPLOAD_PATH } from '../config.js';

export function buildListUrl(resource, params = {}, searchField = 'title') {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;

    if (key === '_limit') {
      query.append('_per_page', value);
      return;
    }

    if (key === '_sort') {
      const order = params._order;
      query.append('_sort', order === 'desc' ? `-${value}` : value);
      return;
    }

    if (key === '_order') return;

    if (key === 'q') {
      query.append(`${searchField}:contains`, value);
      return;
    }

    query.append(key, value);
  });

  const queryString = query.toString();
  return `${API_BASE_URL}/${resource}${queryString ? `?${queryString}` : ''}`;
}

export function buildResourceUrl(resource, id) {
  return `${API_BASE_URL}/${resource}/${id}`;
}

export function buildBaseUrl(resource) {
  return `${API_BASE_URL}/${resource}`;
}

export function buildUploadUrl() {
  return `${API_BASE_URL}${UPLOAD_PATH}`;
}

export function handleResponse(response) {
  if (!response.ok) {
    throw new Error(`Failed to fetch data: ${response.status} ${response.statusText}`);
  }
  return response.json();
}

export function normalizeListResponse(json) {
  if (json && typeof json === 'object' && !Array.isArray(json) && Array.isArray(json.data)) {
    return {
      data: json.data,
      totalCount: json.items ?? json.data.length,
    };
  }

  return {
    data: Array.isArray(json) ? json : [json],
    totalCount: Array.isArray(json) ? json.length : 1,
  };
}

export function normalizeItemResponse(json) {
  return json;
}

export function normalizeCreateRequest(data) {
  return data;
}

export function normalizeUpdateRequest(data) {
  return data;
}

export function normalizeUploadResponse(json) {
  return json;
}
