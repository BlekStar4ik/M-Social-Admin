import dataProvider from './providers/index.js';

export default dataProvider;

export const getList = (...args) => dataProvider.getList(...args);
export const getOne = (...args) => dataProvider.getOne(...args);
export const create = (...args) => dataProvider.create(...args);
export const update = (...args) => dataProvider.update(...args);
export const remove = (...args) => dataProvider.delete(...args);
export const upload = (...args) => dataProvider.upload(...args);

// Legacy compatibility aliases
export const fetchList = getList;
export const fetchOne = getOne;
export const createOne = create;
export const updateOne = update;
export const deleteOne = remove;
export const uploadImage = upload;
