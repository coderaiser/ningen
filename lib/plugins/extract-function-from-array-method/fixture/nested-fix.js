const checkOuter = (a) => a.items.some((b) => b.id === a.id);
const found = list.some(checkOuter);
