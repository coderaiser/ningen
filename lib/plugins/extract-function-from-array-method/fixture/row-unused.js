import {table} from 'table';

export const logRows = (items) => {
    const rows = items.map((item) => [item.id, item.value]);
    console.log(rows);
    return table([]);
};
