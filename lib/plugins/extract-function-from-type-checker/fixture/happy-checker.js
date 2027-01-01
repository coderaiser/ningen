const isMethod = createChecker([
    '-: -> !CallExpression',
    ['+: node.callee.property', ({name}) => METHODS.has(name)],
]);
