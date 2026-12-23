export const report = ({type}) => {
    if (!INSTEAD.has(type))
        return `Unknown type detected: '${type}'`;
    
    const instead = INSTEAD.get(type)
        .map((a) => `'${a}'`)
        .join(', ');
    
    return `Unknown type detected: '${type}'. Use ${instead} instead`;
};
