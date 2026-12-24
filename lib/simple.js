import {parse, types} from 'putout';
import {isPredicateMethod} from '#kind';

const isSubjectNode = (subjects) => ([node]) => isSubject(rootOf(node), subjects);
const getName = ([node, side]) => [
    keyOf(node),
    side,
];

const {
    isBinaryExpression,
    isIdentifier,
    isLogicalExpression,
    isMemberExpression,
    isNullLiteral,
    isNumericLiteral,
    isObjectPattern,
    isStringLiteral,
    isUnaryExpression,
} = types;

const FLAG_PROPERTY = /^(is|has|can|should|will)[A-Z]/;
const MIN_PARAMETER_LENGTH = 3;

const COMBINATIONS = {
    '+': 'add',
    '*': 'multiply',
};

const SIGNS = {
    '>': 'isPositive',
    '<': 'isNegative',
};

const PARITY = {
    '===': 'isEven',
    '!==': 'isOdd',
};

const BOUNDS = {
    '>': 1,
    '>=': 1,
    '<': -1,
    '<=': -1,
};

const capitalize = (name) => name[0].toUpperCase() + name.slice(1);
const getNames = ({value}) => isIdentifier(value) ? value.name : null;

const subjectsOf = ([param]) => {
    if (isObjectPattern(param))
        return param.properties.map(getNames);
    
    return [param?.name];
};

const isSubject = (node, subjects) => isIdentifier(node) && subjects.includes(node.name);
const isNumber = (node, value) => isNumericLiteral(node) && node.value === value;

const memberOf = (node, object) => {
    if (!isMemberExpression(node) || node.computed)
        return null;
    
    if (!isIdentifier(node.object) || node.object.name !== object)
        return null;
    
    return node.property.name;
};

const getterName = ({body, params}) => {
    const [param] = params;
    const isDestructured = isObjectPattern(param) && isSubject(body, subjectsOf(params));
    const property = isDestructured ? body.name : memberOf(body, param?.name);
    
    if (!property || FLAG_PROPERTY.test(property))
        return null;
    
    return `get${capitalize(property)}`;
};

const typeNameOf = ({left, operator, right}, subjects) => {
    if (operator !== '===' || !isUnaryExpression(left) || !isStringLiteral(right))
        return null;
    
    if (left.operator !== 'typeof' || !isSubject(left.argument, subjects))
        return null;
    
    return `is${capitalize(right.value)}`;
};

const parityNameOf = ({left, operator, right}, subjects) => {
    if (!isBinaryExpression(left) || left.operator !== '%')
        return null;
    
    if (!isSubject(left.left, subjects) || !isNumber(left.right, 2) || !isNumber(right, 0))
        return null;
    
    return PARITY[operator];
};

const rootOf = (node) => isMemberExpression(node) ? rootOf(node.object) : node;

const keyOf = (node) => {
    if (isIdentifier(node))
        return node.name;
    
    if (node.computed)
        return null;
    
    const object = keyOf(node.object);
    
    return object && `${object}.${node.property.name}`;
};

const boundsOf = ({left, operator, right}, subjects) => {
    const direction = BOUNDS[operator];
    
    if (!direction)
        return [];
    
    const sides = [
        [left, direction],
        [right, -direction],
    ];
    
    return sides
        .filter(isSubjectNode(subjects))
        .map(getName);
};

const rangeName = ({left, operator, right}, subjects) => {
    if (operator !== '&&' || !isBinaryExpression(left) || !isBinaryExpression(right))
        return null;
    
    const others = boundsOf(right, subjects);
    
    const closes = ([key, side]) => {
        for (const [otherKey, otherSide] of others) {
            if (key && key === otherKey && side !== otherSide)
                return true;
        }
        
        return false;
    };
    
    return boundsOf(left, subjects).some(closes) ? 'isBetween' : null;
};

const predicateName = ({body, params}) => {
    const subjects = subjectsOf(params);
    
    if (isLogicalExpression(body))
        return rangeName(body, subjects);
    
    if (!isBinaryExpression(body))
        return null;
    
    const {
        left,
        operator,
        right,
    } = body;
    
    if (isSubject(left, subjects) && isNumber(right, 0))
        return SIGNS[operator];
    
    if (isSubject(left, subjects) && operator === '===' && isNullLiteral(right))
        return 'isNull';
    
    return typeNameOf(body, subjects) || parityNameOf(body, subjects);
};

const compareName = ({body, params}) => {
    const [first, second] = params;
    
    if (!isBinaryExpression(body) || body.operator !== '-')
        return null;
    
    const property = memberOf(body.left, first?.name);
    
    if (!property || property !== memberOf(body.right, second?.name))
        return null;
    
    return `compare${capitalize(property)}`;
};

const combineName = ({body, params}) => {
    const [first, second] = params;
    
    if (!isBinaryExpression(body) || !isSubject(body.left, [first?.name]))
        return null;
    
    const verb = COMBINATIONS[body.operator];
    
    if (!verb || !isSubject(body.right, [second?.name]) || second.name.length < MIN_PARAMETER_LENGTH)
        return null;
    
    return `${verb}${capitalize(second.name)}`;
};

const NAMERS = {
    map: getterName,
    flatMap: getterName,
    sort: compareName,
    toSorted: compareName,
    reduce: combineName,
};

const getNamer = (method) => isPredicateMethod(method) ? predicateName : NAMERS[method];

export const simpleNameOf = (arrowSource, method) => {
    const namer = getNamer(method);
    
    if (!namer)
        return null;
    
    const {program} = parse(`(${arrowSource});`, {
        isTS: true,
    });
    
    const [{expression}] = program.body;
    
    return namer(expression) || null;
};
