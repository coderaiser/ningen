const isNodeTarget = createTypeChecker([
    ['+: node.value', includesNode],
    ['+: node.value.elements', (a) => isArray(a) && a.some(includesNode)],
]);
