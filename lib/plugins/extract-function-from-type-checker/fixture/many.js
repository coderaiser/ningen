const isTarget = createTypeChecker([
    ['-', (path) => !path.isCallExpression()],
    ['+: node.callee.name', '=', (a) => a === 'run'],
]);
