const isMethod = createTypeChecker([
    '-: -> !CallExpression',
    ['+: node.callee.property', ({name}) => METHODS.has(name)],
]);
