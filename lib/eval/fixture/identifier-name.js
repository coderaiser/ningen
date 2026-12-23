const {isIdentifier} = types;

export const hasTopLevel = (declarations, name) => declarations.some(({id}) => isIdentifier(id) && id.name === name);
