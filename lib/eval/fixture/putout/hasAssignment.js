const isSupportedId = createTypeChecker([
    ['+: -> !ObjectPattern'],
    ['-', isToManyProperties],
    ['-', isNested],
    ['-', ({node}) => node.properties.some(isAssignment)],
    ['+: -> ObjectPattern'],
]);
