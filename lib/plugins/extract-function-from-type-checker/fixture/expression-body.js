const createChecker = (names) => createTypeChecker([
    ['+: node.name', (name) => names.has(name)],
]);
