export const isTarget = createTypeChecker([
    ['+', (path) => path.isProgram()],
]);
