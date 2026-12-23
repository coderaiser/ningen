const isArrowTuple = createTypeChecker([
    ['-: -> !ArrayExpression'],
    ['-: node.elements.length', '!=', 2],
    ['-: node.elements.0 -> !StringLiteral'],
    ['-: node.elements.0.value -> !', (value) => SIGNS.has(value)],
    ['-: node.elements.1 -> !ArrowFunctionExpression'],
    ['+: node.elements.1.body -> !BlockStatement'],
]);
