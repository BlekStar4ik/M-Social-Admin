

/** @typedef {{ key: string, label: string, type: string, resource?: string, displayField?: string, hideInTable?: boolean, subfields?: SubField[] }} Field */
/** @typedef {{ key: string, label: string, type: string }} SubField */

export const RESOURCES = {
  posts: {
    name: 'posts',
    label: 'Посты',
    fields: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'userId', label: 'Автор', type: 'reference', resource: 'users', displayField: 'name' },
      { key: 'title', label: 'Заголовок', type: 'text' },
      { key: 'body', label: 'Текст поста', type: 'textarea', hideInTable: true },
    ],
    searchField: 'title',
    tableColumns: ['id', 'userId', 'title'],
    viewFields: ['id', 'userId', 'title', 'body'],
    filterKey: 'userId',
    filterLabel: 'АВТОРЫ',
    group: 'blog',
  },
  comments: {
    name: 'comments',
    label: 'Комментарии',
    fields: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'postId', label: 'Пост', type: 'reference', resource: 'posts', displayField: 'title' },
      { key: 'email', label: 'Email автора', type: 'email' },
      { key: 'body', label: 'Текст комментария', type: 'textarea' },
    ],
    searchField: 'body',
    tableColumns: ['id', 'postId', 'email', 'body'],
    viewFields: ['id', 'postId', 'email', 'body'],
    filterKey: 'postId',
    filterLabel: 'ПОСТ',
    group: 'blog',
  },
  albums: {
    name: 'albums',
    label: 'Альбомы',
    fields: [
      { key: 'id', label: 'ID', type: 'number' },
      {
        key: 'userId',
        label: 'Владелец',
        type: 'reference',
        resource: 'users',
        displayField: 'name',
      },
      { key: 'title', label: 'Название', type: 'text' },
    ],
    searchField: 'title',
    tableColumns: ['id', 'userId', 'title'],
    viewFields: ['id', 'userId', 'title'],
    filterKey: 'userId',
    filterLabel: 'ВЛАДЕЛЕЦ',
    group: null,
  },
  photos: {
    name: 'photos',
    label: 'Картинки',
    fields: [
      { key: 'id', label: 'ID', type: 'number' },
      {
        key: 'albumId',
        label: 'Альбом',
        type: 'reference',
        resource: 'albums',
        displayField: 'title',
      },
      { key: 'title', label: 'Название', type: 'text' },
      { key: 'url', label: 'Изображение', type: 'image', hideInTable: true },
      { key: 'thumbnailUrl', label: 'Превью', type: 'thumbnail' },
    ],
    searchField: 'title',
    tableColumns: ['id', 'thumbnailUrl', 'title', 'albumId'],
    viewFields: ['id', 'title', 'albumId', 'thumbnailUrl', 'url'],
    filterKey: 'albumId',
    filterLabel: 'АЛЬБОМ',
    group: null,
  },
  todos: {
    name: 'todos',
    label: 'Задания',
    fields: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'userId', label: 'Автор', type: 'reference', resource: 'users', displayField: 'name' },
      { key: 'title', label: 'Текст', type: 'text' },
      { key: 'completed', label: 'Выполнена', type: 'boolean' },
    ],
    searchField: 'title',
    tableColumns: ['id', 'userId', 'title', 'completed'],
    viewFields: ['id', 'userId', 'title', 'completed'],
    filterKey: 'userId',
    filterLabel: 'АВТОР',
    group: null,
  },
  users: {
    name: 'users',
    label: 'Пользователи',
    fields: [
      { key: 'id', label: 'ID', type: 'number' },
      { key: 'name', label: 'ФИО', type: 'text' },
      { key: 'username', label: 'Никнейм', type: 'text' },
      { key: 'email', label: 'E-mail', type: 'email' },
      { key: 'phone', label: 'Телефон', type: 'text' },
      { key: 'website', label: 'Веб-сайт', type: 'url', hideInTable: true },
      {
        key: 'address',
        label: 'Адрес',
        type: 'object',
        hideInTable: true,
        subfields: [
          { key: 'zipcode', label: 'Индекс', type: 'text' },
          { key: 'city', label: 'Город', type: 'text' },
          { key: 'street', label: 'Улица', type: 'text' },
        ],
      },
      {
        key: 'company',
        label: 'Компания',
        type: 'object',
        hideInTable: true,
        subfields: [
          { key: 'name', label: 'Название', type: 'text' },
          { key: 'catchPhrase', label: 'Описание', type: 'textarea' },
        ],
      },
    ],
    searchField: 'name',
    hasSubResources: ['posts', 'albums', 'todos'],
    tableColumns: ['id', 'name', 'username', 'email', 'phone'],
    viewFields: ['id', 'name', 'username', 'email', 'phone', 'website', 'address', 'company'],
    group: null,
  },
};


export const RESOURCE_PAGE_TITLES = {
  users: 'ПОЛЬЗОВАТЕЛИ',
  posts: 'ПОСТЫ',
  comments: 'КОММЕНТАРИИ',
  albums: 'АЛЬБОМЫ',
  photos: 'КАРТИНКИ',
  todos: 'ЗАДАНИЯ',
};


export const RESOURCE_VIEW_TITLES = {
  users: 'ПОЛЬЗОВАТЕЛЯ',
  posts: 'ПОСТА',
  comments: 'КОММЕНТАРИЯ',
  albums: 'АЛЬБОМА',
  photos: 'КАРТИНКИ',
  todos: 'ЗАДАНИЯ',
};


export const RESOURCE_FORM_LABELS = {
  posts: 'ПОСТ',
  comments: 'КОММЕНТАРИЙ',
  albums: 'АЛЬБОМ',
  photos: 'КАРТИНКУ',
  todos: 'ЗАДАЧУ',
  users: 'ПОЛЬЗОВАТЕЛЯ',
};

export const MENU_ITEMS = [
  { key: 'home', path: '/', label: 'Главная', icon: 'home' },
  { key: 'users', path: '/users', label: 'Пользователи', icon: 'users' },
  { key: 'todos', path: '/todos', label: 'Задания', icon: 'todos' },
  { key: 'photos', path: '/photos', label: 'Картинки', icon: 'photos' },
  { key: 'albums', path: '/albums', label: 'Альбомы', icon: 'albums' },
  {
    key: 'blog',
    label: 'Блог',
    icon: 'blog',
    children: [
      { key: 'posts', path: '/posts', label: 'Посты' },
      { key: 'comments', path: '/comments', label: 'Комментарии' },
    ],
  },
];
