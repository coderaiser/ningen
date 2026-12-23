const isArrow = createTypeChecker([
    ['-: parentPath -> !ArrowFunctionExpression'],
    ['+', (path) => path.parentPath.node.body === path.node],
]);
