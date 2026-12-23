const isSupportedForOf = createTypeChecker([
    ['+: -> !ObjectPattern'],
    ['+', hasOneProperty],
    ['-', ({node}, {variables}) => variables.length === node.properties.length],
    ['+: -> ObjectPattern'],
]);
