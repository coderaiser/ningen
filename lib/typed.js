const isUntyped = (param) => !(param.left || param).typeAnnotation;

export const hasUntypedParams = ({node}) => node.params.some(isUntyped);
