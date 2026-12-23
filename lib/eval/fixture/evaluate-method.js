const isEvaluateCall = createTypeChecker([
    ['-: node.callee -> !MemberExpression'],
    ['-: node.callee.property -> !Identifier'],
    ['+: node.callee.property', ({name}) => EVALUATE_METHODS.has(name)],
]);
