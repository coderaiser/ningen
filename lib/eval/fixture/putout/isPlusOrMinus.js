const isSupportedReference = createTypeChecker([
    ['-: parent -> !BinaryExpression'],
    ['+: parent.operator ->', (a) => /^[+-]$/.test(a)],
]);
