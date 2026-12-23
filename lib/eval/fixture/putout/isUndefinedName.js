const check = createTypeChecker([
    ['-: node.arguments.1 -> RegExpLiteral'],
    ['+: node.arguments.1 -> StringLiteral'],
    ['+: node.arguments.1 -> NumericLiteral'],
    ['+: node.arguments.1 -> BooleanLiteral'],
    ['+: node.arguments.1 -> NullLiteral'],
    ['+: node.arguments.1 -> BigIntLiteral'],
    ['+: node.arguments.1 -> TemplateLiteral'],
    ['+: node.arguments.1', (a) => isIdentifier(a, {
    name: 'undefined',
})],
    ['+', isExpected],
    ['+', isPrimitiveExpected],
]);
