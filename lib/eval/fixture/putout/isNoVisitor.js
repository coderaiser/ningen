export const filter = createTypeChecker([
    ['-', isNotNumber],
    ['-', (path) => !getVisitor(path)],
    ['-', hasNoParam],
    ['+', isValue],
]);
