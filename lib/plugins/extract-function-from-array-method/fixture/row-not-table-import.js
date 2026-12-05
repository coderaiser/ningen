import {table} from './my-local-table.js';

export const showRows = (items) => table(items.map((item) => [item.id, item.value]));
