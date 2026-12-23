const isTableCallExpression = createTypeChecker([
    ['-: -> !CallExpression'],
    ['-: node.callee -> !Identifier'],
    ['+', (path) => isTableImportSpecifier(getBindingPath(path, path.node.callee.name))],
]);
