const hasAssignment = ({node}) => node.properties.some(({value}) => isAssignmentPattern(value));
