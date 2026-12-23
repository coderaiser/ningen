const isStatic = (node) => {
    if (isLiteral(node) || isIdentifier(node))
        return true;
    
    if (isArrayExpression(node))
        return node.elements.every(isStatic);
    
    if (isObjectExpression(node))
        return node.properties.every((node) => isObjectProperty(node) && !node.computed && isStatic(node.value));
    
    return false;
};
