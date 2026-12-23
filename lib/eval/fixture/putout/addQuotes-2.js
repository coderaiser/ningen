export const report = ({names}) => {
    const quotedNames = names
        .map((a) => `'${a}'`)
        .join(', ');
    
    return `Avoid duplicate keys: ${quotedNames}`;
};
