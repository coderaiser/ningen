const isTarget = createMatcher([
    ['+', (path) => path.isProgram()],
]);
