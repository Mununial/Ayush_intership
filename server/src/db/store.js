import { useMySQL } from '../config/env.js';
import { mysqlStore } from './mysqlAdapter.js';
import { localStore } from './localStore.js';

export const store = useMySQL ? mysqlStore : localStore;
export const storeMode = useMySQL ? 'mysql' : 'local-preview';
