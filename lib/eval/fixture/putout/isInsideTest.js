const checkAwait = (vars, path) => {
    if (!path.find(({parentPath}) => compare(parentPath, 'test(__a, __b)')))
        return false;
    
    return !path.parentPath.isAwaitExpression();
};
