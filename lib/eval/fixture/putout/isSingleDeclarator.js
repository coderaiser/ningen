const isDeclare = createTypeChecker([
    ['-: parentPath -> !VariableDeclarator'],
    ['-: parentPath.node.id -> !Identifier'],
    ['+', (path) => path.parentPath.parentPath.node.declarations.length === 1],
]);
