export const filter = createTypeChecker([
    ['-', ({parentPath}) => !compare(parentPath, 'Number(__a)')],
    ['-', isNoVisitor],
    ['-', hasNoParam],
    ['+', isValue],
]);
