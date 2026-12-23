const isGuarded = createTypeChecker([
    ['-: node.body.body.length', '<', 2],
    ['-', ({node}) => !isPushCall(node.body.body.at(-1))],
    ['-', hasReturnValue],
    ['-', hasSeveralPushes],
    ['+: -> +'],
]);
