export const traverseArrayExpression = (use) => {
    const traverseObjExpression = traverseObjectExpression(use);
    
    return (elementsPaths) => {
        for (const elementPath of elementsPaths.filter(({node}) => Boolean(node))) {
            const {node} = elementPath;
            
            if (isIdentifier(node))
                use(elementPath, node.name);
            
            if (node.properties)
                traverseObjExpression(elementPath.get('properties'));
        }
    };
};
