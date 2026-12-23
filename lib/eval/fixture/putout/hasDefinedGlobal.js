export const filter = createTypeChecker([
    ['-: node.declaration -> !ObjectExpression'],
    ['-', hasNoEntry],
    ['-', hasNodeTarget],
    ['-', ({parentPath}) => hasGlobalDefine(parentPath)],
    ['-', hasWrongPlugins],
    ['+: -> +'],
]);
