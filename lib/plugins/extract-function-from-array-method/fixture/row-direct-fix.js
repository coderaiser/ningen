import {table} from 'table';

const createRow = (item) => [item.id, item.value];

export const showRows = (items) => table(items.map(createRow));
