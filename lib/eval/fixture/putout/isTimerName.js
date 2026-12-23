const isTimerCall = createTypeChecker([
    ['-: node.callee -> !Identifier'],
    ['+: node.callee.name ->', (a) => NAMES.includes(a)],
]);
