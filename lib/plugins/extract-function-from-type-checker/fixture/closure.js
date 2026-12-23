const createChecker = (names) => {
    return createTypeChecker([
        ['+: node.name', (name) => names.has(name)],
    ]);
};
