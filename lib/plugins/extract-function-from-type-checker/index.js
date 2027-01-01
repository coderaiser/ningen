import {
    operator,
    types,
    template,
} from 'putout';
import {
    isVerbName,
    reorderVerbFirst,
} from '#plugin';
import {pickExamples} from '#style';
import {checkName} from '#kind';
import {simpleNameOf} from '#simple';
import {hasUntypedParams} from '#typed';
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

const CHECKERS = new Set([
    'createTypeChecker',
    'createChecker',
]);

const isCheckerName = ({node}) => CHECKERS.has(node.callee.name);

const isTypeCheckerCall = createTypeChecker([
    ['-: node.arguments.0 -> !ArrayExpression'],
    ['+', isCheckerName],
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
        
        const {names, isTS} = options;
        const keepsTypes = (arrow) => !isTS || !hasUntypedParams(arrow);
        
        for (const arrow of findArrows(path).filter(keepsTypes)) {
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
    
    const {callee} = path.findParent(isTypeCheckerCall).node;
    
    return {
        checker: callee.name,
        contextLines: source.slice(node.start, node.end),
        arrowSource: path.toString(),
        simpleName: simpleNameOf(path.toString(), 'createTypeChecker'),
        existingNames: Object.keys(path.scope.getAllBindings()),
    };
};

export const report = (path, {name, options} = {}) => {
    if (!name)
        return buildPlaceRecord(path, options.source);
    
    const {callee} = path.findParent(isTypeCheckerCall).node;
    
    return `Inline arrow passed to '${callee.name}' — extract and name it '${name}'`;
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

const getRejection = (name, {unavailable, arrowSource}) => {
    if (unavailable.has(name))
        return 'taken';
    
    if (!isVerbName(name))
        return 'not a verb';
    
    return checkName(name, {
        method: 'createTypeChecker',
        taken: unavailable,
        arrowSource,
    });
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
            checker,
            contextLines,
            existingNames,
            simpleName,
        } = message;
        
        const unavailable = new Set([...existingNames, ...chosenThisRun]);
        const rejected = new Set();
        const attempts = [];
        let chosen = null;
        let vagueName = null;
        
        if (simpleName && !unavailable.has(simpleName)) {
            trace?.({
                code: arrowSource,
                source: 'mechanical',
                attempts: [],
                name: simpleName,
            });
            chosenThisRun.add(simpleName);
            names.set(`${position.line}:${position.column}`, simpleName);
            continue;
        }
        
        const shots = pickExamples(examples, {
            arrowSource,
            method: 'createTypeChecker',
        });
        
        for (let attempt = 0; attempt < retryBudget; ++attempt) {
            const prompt = buildPrompt({
                checker,
                contextLines,
                arrowSource,
                avoid: [...unavailable],
                rejected: [...rejected],
                examples: shots,
            });
            
            const {name} = await generateOnce({
                prompt,
                attempt,
                maxTokens: MAX_NAME_TOKENS,
            });
            
            const candidate = isVerbName(name) ? name : reorderVerbFirst(name);
            
            const rejection = getRejection(candidate, {
                unavailable,
                arrowSource,
            });
            
            attempts.push({
                prompt,
                reply: name,
                rejected: rejection,
            });
            
            if (!rejection) {
                chosen = candidate;
                break;
            }
            
            if (rejection === 'vague')
                vagueName ||= candidate;
            
            if (candidate)
                rejected.add(candidate);
        }
        
        chosen ||= vagueName;
        
        if (chosen) {
            chosenThisRun.add(chosen);
            names.set(`${position.line}:${position.column}`, chosen);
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
