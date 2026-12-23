export const getRequirements = (root) => {
    const lists = [
        getPath(root, ['project', 'dependencies']),
        ...getValues(getPath(root, ['dependency-groups'])),
    ];
    
    return lists
        .filter(isArrayExpression)
        .flatMap((list) => list.get('elements'))
        .filter(isStringLiteral);
};
