export const filter = createTypeChecker([
    ['-: node.declaration -> !ObjectExpression'],
    ['-', (path) => !getConfigProperty(path, 'entry')],
    ['-', hasNodeTarget],
    ['-', hasDefinedGlobal],
    ['-', hasWrongPlugins],
    ['+: -> +'],
]);
