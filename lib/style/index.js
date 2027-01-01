import {parse, types} from 'putout';
import {isVerbName} from '#plugin';
import {isPredicateMethod} from '#kind';

const isTokenPresent = (second) => (token) => second.has(token);
const MAX_EXAMPLES = 6;
const MIN_EXAMPLES = 3;
const MAX_ARROW_LENGTH = 150;
const SAME_METHOD_BONUS = .2;

const CALLBACK_METHODS = new Set([
    'filter',
    'map',
    'find',
    'findIndex',
    'some',
    'every',
    'flatMap',
    'forEach',
    'reduce',
    'sort',
    'toSorted',
]);

const {
    isArrowFunctionExpression,
    isBlockStatement,
    isVariableDeclaration,
} = types;

const CHECKER_CALL = /create(Type)?Checker/;

const getMethod = ([, method]) => method;
const isCallbackMethod = (method) => CALLBACK_METHODS.has(method);
const isCallback = ({method}) => method;

const oneLine = (code) => code.replace(/\s+/g, ' ');

const declarationsOf = (node) => {
    const declaration = node.declaration || node;
    
    return isVariableDeclaration(declaration) ? declaration.declarations : [];
};

const isShortArrow = ({id, init}) => {
    if (!isArrowFunctionExpression(init) || !isVerbName(id.name))
        return false;
    
    if (isBlockStatement(init.body) || isArrowFunctionExpression(init.body))
        return false;
    
    return MAX_ARROW_LENGTH >= init.end - init.start;
};

const methodOf = (source, name) => {
    const escaped = name.replaceAll('$', '\\$');
    const isChecker = CHECKER_CALL.test(source) && RegExp(`['"\`]\\s*,\\s*${escaped}\\s*\\]`).test(source);
    
    if (isChecker)
        return 'createTypeChecker';
    
    const calls = source.matchAll(RegExp(`\\.(\\w+)\\(${escaped}[,)]`, 'g'));
    
    return Array
        .from(calls, getMethod)
        .find(isCallbackMethod);
};

export const collectExamples = (source, {isTS} = {}) => {
    const {program} = parse(source, {
        isTS,
    });
    
    const toExample = ({id, init}) => ({
        name: id.name,
        arrow: oneLine(source.slice(init.start, init.end)),
        method: methodOf(source, id.name),
    });
    
    return program.body
        .flatMap(declarationsOf)
        .filter(isShortArrow)
        .map(toExample)
        .filter(isCallback);
};

const tokensOf = (code) => new Set(code.match(/[A-Za-z]+/g));

const similarity = (a, b) => {
    const first = tokensOf(a);
    const second = tokensOf(b);
    const common = [...first].filter(isTokenPresent(second));
    
    return common.length / (first.size + second.size - common.length);
};

export const pickExamples = (all, {arrowSource, method}) => {
    const isSameKind = (example) => isPredicateMethod(example.method) === isPredicateMethod(method);
    const examples = all.filter(isSameKind);
    
    if (examples.length < MIN_EXAMPLES)
        return [];
    
    const score = (example) => similarity(example.arrow, arrowSource) + (example.method === method) * SAME_METHOD_BONUS;
    const byScore = (a, b) => score(b) - score(a);
    
    return examples
        .toSorted(byScore)
        .slice(0, MAX_EXAMPLES)
        .toReversed();
};
