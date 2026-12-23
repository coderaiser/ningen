function getPropertyNames(path) {
    const {parentPath} = path.parentPath;
    const {node} = parentPath;
    
    if (!node)
        return [];
    
    const names = node.properties
        .filter(isObjectProperty)
        .map(({key}) => extract(key));
    
    return names;
}
