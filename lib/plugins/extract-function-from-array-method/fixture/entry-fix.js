const createEntry = (item) => [item.id, item.value];
const data = Object.fromEntries(items.map(createEntry));
