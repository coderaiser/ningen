const isNotCall = (path) => !path.isCallExpression();
const isRun = (a) => a === 'run';

const isTarget = createTypeChecker([
    ['-', isNotCall],
    ['+: node.callee.name', '=', isRun],
]);
