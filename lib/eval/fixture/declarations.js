const {isVariableDeclaration} = types;

export const getDeclarations = (program) => program.get('body')
    .filter(isVariableDeclaration)
    .flatMap((stmt) => stmt.node.declarations);
