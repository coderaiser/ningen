const isSupportedProperty = createTypeChecker([
    ['-', ({node}) => node.shorthand],
    ['-: node.value -> StringLiteral'],
    ['-', isKeyMismatch],
    ['+: -> +'],
]);
