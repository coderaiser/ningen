function getKeys({node}) {
    const {id} = node;
    
    if (!id)
        return [];
    
    const {properties} = id;
    
    if (!properties)
        return [];
    
    return properties.map((a) => a.key);
}
