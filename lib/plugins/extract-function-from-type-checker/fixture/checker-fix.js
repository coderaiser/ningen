const isKnownMethod = ({name}) => METHODS.has(name);
const isMethod = createTypeChecker([
    '-: -> !CallExpression',
    ['+: node.callee.property', isKnownMethod],
]);
