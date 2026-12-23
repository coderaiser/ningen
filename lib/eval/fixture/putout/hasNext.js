const isLast = createTypeChecker([
    ['-: parentPath -> !BlockStatement'],
    ['-', (path) => path.getNextSibling().node],
    ['+: parentPath.parentPath', isFunction],
]);
