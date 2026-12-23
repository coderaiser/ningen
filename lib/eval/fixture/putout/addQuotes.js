const createReport = (filename) => ({name, matchedElements}) => {
    let insteadOf = '';
    
    if (matchedElements.length) {
        const replacedNames = matchedElements.map(getValue);
        const namesLine = replacedNames
            .map((a) => `'${a}'`)
            .join(', ');
        
        insteadOf = ` instead of ${namesLine}`;
    }
    
    return `Add '${name}'${insteadOf} to '${filename}'`;
};
