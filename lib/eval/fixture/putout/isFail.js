const isComparison = createTypeChecker([
    ['-: -> !ArrayExpression'],
    ['-: node.elements.length', '!=', 3],
    ['-: node.elements.0 -> !StringLiteral'],
    ['-: node.elements.1 -> !StringLiteral'],
    ['-: node.elements.0.value -> !', (a) => a.startsWith('-')],
    ['+: node.elements.1.value ->', isComparisonOperator],
]);
