export default (items) => {
    return items.filter(({declared, used}) => declared && !used);
};
