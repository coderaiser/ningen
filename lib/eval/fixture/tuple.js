const findTuples = (path) => path
    .get('elements')
    .filter(({node}) => isArrayExpression(node));
