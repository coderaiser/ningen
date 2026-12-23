const getBlockUID = (a) => a.find((a) => isArrowFunctionExpression(a) || isBlockStatement(a))?.scope.uid;
