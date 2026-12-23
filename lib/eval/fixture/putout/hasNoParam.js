export const filter = createTypeChecker([
    ['-', isNotNumber],
    ['-', isNoVisitor],
    ['-', (path) => !getVisitor(path).node.params.length],
    ['+', isValue],
]);
