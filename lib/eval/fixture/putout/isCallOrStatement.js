const isCall = (path) => {
    return isCallExpression(path.find((path) => path.isCallExpression() || path.isStatement()));
};
