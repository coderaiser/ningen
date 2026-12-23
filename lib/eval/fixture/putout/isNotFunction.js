const isSyncFunction = createTypeChecker([
    ['-', (a) => !a.isFunction()],
    ['-', looksLikePromise],
    ['-', isTypePromise],
    ['+: node.async -> -'],
]);
