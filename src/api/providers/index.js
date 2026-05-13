import jsonServerProvider from './jsonServer.js';
import prodApiProvider from './prodApi.js';
import { DATA_PROVIDER_TYPE } from '../config.js';

const providers = {
  'json-server': jsonServerProvider,
  'prod-api': prodApiProvider,
};

const dataProvider = providers[DATA_PROVIDER_TYPE] || jsonServerProvider;

export default dataProvider;
export { dataProvider, jsonServerProvider, prodApiProvider };
