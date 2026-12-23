const isTarget = createTypeChecker([
    '-: -> !CallExpression',
    ['+', isRoot],
]);
