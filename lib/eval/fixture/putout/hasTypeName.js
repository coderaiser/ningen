function validateTypeNames(checkers) {
    for (const {typeName} of checkers.filter(({typeName}) => isString(typeName))) {
        if (typeName.includes(':'))
            throw Error(`☝️Looks like typeName includes ':', most likely you forget the arrow: ' -> '`);
    }
}
