import {
    operator,
    types,
    template,
} from 'putout';
import {
    isVerbName,
    reorderVerbFirst,
} from '#plugin';
import {
    pickExamples,
    buildExamplesPrompt,
} from '#style';
import {buildPrompt} from './prompt.js';

const MAX_NAME_TOKENS = 16;

const {
    createTypeChecker,
    insertBefore,
    replaceWith,
} = operator;

const {
    blockStatement,
    identifier,
    isArrayExpression,
    returnStatement,
} = types;

const isTypeCheckerCall = createTypeChecker([
    ['-: node.arguments.0 -> !ArrayExpression'],
    ['+: node.callee.name', '=', 'createTypeChecker'],
]);

const isExpressionBodyArrow = createTypeChecker([
    '-: -> !ArrowFunctionExpression',
    '+: node.body -> !BlockStatement',
]);

const isTuple = ({node}) => isArrayExpression(node);
const getElements = (path) => path.get('elements');
const isArrow = (path) => path.isArrowFunctionExpression();

const findArrows = (path) => getElements(path.get('arguments.0'))
    .filter(isTuple)
    .flatMap(getElements)
    .filter(isArrow);

const positionKeyOf = (path) => {
    const {line, column} = path.node.loc.start;
    return `${line}:${column}`;
};

export const traverse = ({push, options = {}}) => ({
    CallExpression(path) {
        if (!isTypeCheckerCall(path))
            return;
        
        const {names} = options;
        
        for (const arrow of findArrows(path)) {
            if (!names) {
                push(arrow);
                continue;
            }
            
            const name = names[positionKeyOf(arrow)];
            
            if (name)
                push(arrow, {
                    name,
                });
        }
    },
});

const buildPlaceRecord = (path, source) => {
    const {node} = path.getStatementParent();
    
    return {
        contextLines: source.slice(node.start, node.end),
        arrowSource: path.toString(),
        existingNames: Object.keys(path.scope.getAllBindings()),
    };
};

export const report = (path, {name, options} = {}) => {
    if (!name)
        return buildPlaceRecord(path, options.source);
    
    return `Inline arrow passed to 'createTypeChecker' — extract and name it '${name}'`;
};

const insertDeclaration = (callPath, declaration) => {
    const fnPath = callPath.getFunctionParent();
    
    if (isExpressionBodyArrow(fnPath)) {
        const bodyPath = fnPath.get('body');
        replaceWith(bodyPath, blockStatement([declaration, returnStatement(bodyPath.node)]));
        
        return;
    }
    
    insertBefore(callPath.getStatementParent(), declaration);
};

export const fix = (path, {name}) => {
    const declaration = template.ast(`const ${name} = ${path.toString()};`);
    const callPath = path.findParent(isTypeCheckerCall);
    
    replaceWith(path, identifier(name));
    insertDeclaration(callPath, declaration);
};

const getRejection = (name, unavailable) => {
    if (unavailable.has(name))
        return 'taken';
    
    return isVerbName(name) ? null : 'not a verb';
};

export const reason = async (places, overrides = {}) => {
    const {
        generateOnce,
        retryBudget = 3,
        taken = [],
        trace,
        examples = [],
    } = overrides;
    
    const names = new Map();
    const chosenThisRun = new Set(taken);
    
    for (const {position, message} of places) {
        const {
            arrowSource,
            contextLines,
            existingNames,
        } = message;
        
        const unavailable = new Set([...existingNames, ...chosenThisRun]);
        const rejected = new Set();
        const attempts = [];
        let chosen = null;
        
        const shots = pickExamples(examples, {
            arrowSource,
            method: 'createTypeChecker',
        });
        
        for (let attempt = 0; attempt < retryBudget; ++attempt) {
            const prompt = shots.length
                ? buildExamplesPrompt({
                    examples: shots,
                    arrowSource,
                    rejected: [...rejected],
                })
                : buildPrompt({
                    contextLines,
                    arrowSource,
                    avoid: [...unavailable],
                    rejected: [...rejected],
                });
            
            const {name} = await generateOnce({
                prompt,
                attempt,
                maxTokens: MAX_NAME_TOKENS,
            });
            
            const candidate = isVerbName(name) ? name : reorderVerbFirst(name);
            
            const rejection = getRejection(candidate, unavailable);
            
            attempts.push({
                prompt,
                reply: name,
                rejected: rejection,
            });
            
            if (!rejection) {
                chosen = candidate;
                chosenThisRun.add(candidate);
                names.set(`${position.line}:${position.column}`, candidate);
                break;
            }
            
            if (unavailable.has(candidate))
                rejected.add(candidate);
        }
        
        trace?.({
            code: arrowSource,
            source: 'model',
            attempts,
            name: chosen,
        });
    }
    
    return names;
};
