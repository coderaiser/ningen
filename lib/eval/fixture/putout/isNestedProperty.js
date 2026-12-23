const isNested = ({node}) => node.properties.some(({value}) => isObjectPattern(value));
