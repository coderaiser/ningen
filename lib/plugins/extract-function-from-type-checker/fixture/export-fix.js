const isRoot = (path) => path.isProgram();

export const isTarget = createTypeChecker([
    ['+', isRoot],
]);
