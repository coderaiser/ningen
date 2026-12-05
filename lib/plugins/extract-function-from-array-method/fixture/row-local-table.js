const table = (rows) => rows;

export const showRows = (items) => table(items.map((item) => [item.id, item.value]));
