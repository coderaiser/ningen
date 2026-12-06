import {table} from 'table';

export const showRows = (items) => table(items.map((item, index) => [item.id, index]));
