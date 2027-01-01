const isKnownMethod = ({name}) => METHODS.has(name);
const isMethod = createChecker([
    '-: -> !CallExpression',
    ['+: node.callee.property', isKnownMethod],
]);
