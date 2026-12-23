const getValues = (path) => {
    if (!isObjectExpression(path))
        return [];
    
    return path.get('properties').map((property) => property.get('value'));
};
