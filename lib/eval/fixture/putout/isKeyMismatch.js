const isSupportedProperty = createTypeChecker([
    ['-', isShorthand],
    ['-: node.value -> StringLiteral'],
    ['-', ({node}) => node.computed !== isStringLiteral(node.key)],
    ['+: -> +'],
]);
