const isTarget = createTypeChecker(checkers, {
    instrumentCoverage: (a, b) => b,
});
