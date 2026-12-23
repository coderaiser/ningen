import {parse, types} from 'putout';
import {isVerbName} from '#plugin';

const isTokenPresent = (second) => (token) => second.has(token);
const MAX_EXAMPLES = 6;
const MIN_EXAMPLES = 3;
const MAX_ARROW_LENGTH = 150;
const SAME_METHOD_BONUS = .2;

const {
    isArrowFunctionExpression,
    isBlockStatement,
    isVariableDeclaration,
} = types;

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
    const [, method] = source.match(RegExp(`\\.(\\w+)\\(${escaped}[,)]`)) || [];
    
    return method;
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
        .map(toExample);
};

const tokensOf = (code) => new Set(code.match(/[A-Za-z]+/g));

const similarity = (a, b) => {
    const first = tokensOf(a);
    const second = tokensOf(b);
    const common = [...first].filter(isTokenPresent(second));
    
    return common.length / (first.size + second.size - common.length);
};

export const pickExamples = (examples, {arrowSource, method}) => {
    if (examples.length < MIN_EXAMPLES)
        return [];
    
    const score = (example) => similarity(example.arrow, arrowSource) + (example.method === method) * SAME_METHOD_BONUS;
    const byScore = (a, b) => score(b) - score(a);
    
    return examples
        .toSorted(byScore)
        .slice(0, MAX_EXAMPLES)
        .toReversed();
};

const toShot = ({arrow, name}) => `Function: ${arrow}\nName: ${name}`;

export const buildExamplesPrompt = ({examples, arrowSource, rejected = []}) => [
    rejected.length && `Do not answer: ${rejected.join(', ')}.`,
    'Name the last function the way the other functions are named. Short names: isX, hasX, getX. Reply with the name only.',
    ...examples.map(toShot),
    `Function: ${oneLine(arrowSource)}\nName:`,
]
    .filter(Boolean)
    .join('\n');
