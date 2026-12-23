const isSupportedForOf = createTypeChecker([
    ['+: -> !ObjectPattern'],
    ['+', ({node}) => node.properties.length === 1],
    ['-', isFullyUnreferenced],
    ['+: -> ObjectPattern'],
]);
