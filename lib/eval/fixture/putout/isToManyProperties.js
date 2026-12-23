const isSupportedId = createTypeChecker([
    ['+: -> !ObjectPattern'],
    ['-', ({node}, {maxProperties}) => node.properties.length > maxProperties],
    ['-', isNested],
    ['-', hasAssignment],
    ['+: -> ObjectPattern'],
]);
