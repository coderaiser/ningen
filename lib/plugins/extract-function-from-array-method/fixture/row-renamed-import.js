import {render as table} from 'table';

export const showRows = (items) => table(items.map((item) => [item.id, item.value]));
