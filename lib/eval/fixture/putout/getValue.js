function getElements({node}) {
    const {properties, elements} = node;
    
    if (elements)
        return elements.filter(Boolean);
    
    return properties
        .map(({value}) => value)
        .filter(Boolean);
}
