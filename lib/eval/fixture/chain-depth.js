const isSingleChain = createTypeChecker([
    ['-: node.expressions.length', '!=', 1],
    ['+: node.expressions.0 ->', (node) => chainDepthOf(node) >= MIN_CHAIN_DEPTH],
]);
