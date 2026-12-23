const isTarget = createChecker([
    ['+', (path) => path.isProgram()],
]);
