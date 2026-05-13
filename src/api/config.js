export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
export const DATA_PROVIDER_TYPE = import.meta.env.VITE_DATA_PROVIDER_TYPE || 'json-server';
export const UPLOAD_PATH = '/upload';

export const ENDPOINTS = {
  users: 'users',
  posts: 'posts',
  comments: 'comments',
  albums: 'albums',
  photos: 'photos',
  todos: 'todos',
};
