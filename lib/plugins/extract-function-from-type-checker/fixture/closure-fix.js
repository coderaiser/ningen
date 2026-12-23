const createChecker = (names) => {
    const isKnown = (name) => names.has(name);
    
    return createTypeChecker([
        ['+: node.name', isKnown],
    ]);
};
