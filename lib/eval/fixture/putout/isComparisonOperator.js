const isComparison = createTypeChecker([
    ['-: -> !ArrayExpression'],
    ['-: node.elements.length', '!=', 3],
    ['-: node.elements.0 -> !StringLiteral'],
    ['-: node.elements.1 -> !StringLiteral'],
    ['-: node.elements.0.value -> !', isFail],
    ['+: node.elements.1.value ->', (a) => a in INVERT],
]);
