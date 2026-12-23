const checkArray = ({__array}) => {
    const {elements} = __array;
    
    return elements.filter((a) => !a && typeof a === 'object').length === elements.length;
};
