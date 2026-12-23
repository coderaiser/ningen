const isSupportedId = createTypeChecker([
    ['+: -> !ObjectPattern'],
    ['-', isToManyProperties],
    ['-', ({node}) => node.properties.some(isNestedProperty)],
    ['-', hasAssignment],
    ['+: -> ObjectPattern'],
]);
