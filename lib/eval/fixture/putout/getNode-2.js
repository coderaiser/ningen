export const fix = ({path, properties}) => {
    const nodes = properties.map((path) => path.node);
    const value = arrayExpression([
        objectExpression(nodes),
    ]);
    
    const instances = identifier('instances');
    const property = objectProperty(instances, value);
    
    properties.map(remove);
    path.node.value.properties = [property];
};
