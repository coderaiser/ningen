import {
    operator,
    types,
    template,
} from 'putout';
import {isPadded, isVague} from '#kind';
import {buildPrompt} from './prompt.js';

const MAX_NAME_TOKENS = 16;
const MIN_CHAIN_DEPTH = 2;

const {
    createTypeChecker,
    getBinding,
    insertBefore,
    replaceWith,
} = operator;

const {
    blockStatement,
    identifier,
    isCallExpression,
    isMemberExpression,
    returnStatement,
} = types;

const chainDepthOf = (current) => {
    let depth = 0;
    
    while (isCallExpression(current) && isMemberExpression(current.callee)) {
        ++depth;
        current = current.callee.object;
    }
    
    return depth;
};

const isChainExpression = (node) => chainDepthOf(node) >= MIN_CHAIN_DEPTH;

const isSingleChain = createTypeChecker([
    ['-: node.expressions.length', '!=', 1],
    ['+: node.expressions.0 ->', isChainExpression],
]);

const lastCalleePropertyName = (current) => {
    while (isCallExpression(current) && isMemberExpression(current.callee))
        current = current.callee;
    
    return current.property.name;
};

export const statementContextOf = (path, source) => {
    const stmt = path.getStatementParent();
    return source.slice(stmt.node.start, stmt.node.end);
};

const findFreeNames = (path) => {
    const programScope = path.scope.getProgramParent();
    const free = new Set();
    
    path.traverse({
        Identifier(idPath) {
            if (!idPath.isReferencedIdentifier())
                return;
            
            const {name} = idPath.node;
            const binding = getBinding(path, name);
            
            if (!binding || binding.scope === programScope)
                return;
            
            free.add(name);
        },
    });
    
    return [...free];
};

const positionKeyOf = (path) => {
    const {line, column} = path.node.loc.start;
    return `${line}:${column}`;
};

export const traverse = ({push, options = {}}) => ({
    TemplateLiteral(path) {
        if (!isSingleChain(path))
            return;
        
        const exprPath = path.get('expressions.0');
        
        const {names} = options;
        
        if (!names) {
            push(exprPath);
            return;
        }
        
        const name = names[positionKeyOf(exprPath)];
        
        if (name)
            push(exprPath, {
                name,
            });
    },
});

const buildPlaceRecord = (path, source) => ({
    contextLines: statementContextOf(path, source),
    chainSource: path.toString(),
    lastMethod: lastCalleePropertyName(path.node),
    existingNames: [
        ...Object.keys(
            path.scope
                .getProgramParent()
                .getAllBindings(),
        ),
        ...findFreeNames(path),
    ],
});

export const report = (path, {name, options} = {}) => {
    if (!name)
        return buildPlaceRecord(path, options?.source);
    
    return `Inline chained expression in template literal — extract and name it '${name}'`;
};

const isExpressionBodyArrow = createTypeChecker([
    '-: -> !ArrowFunctionExpression',
    '+: node.body -> !BlockStatement',
]);

const getExpressionBodyArrow = (path) => {
    const fnPath = path.getFunctionParent();
    
    if (!isExpressionBodyArrow(fnPath))
        return null;
    
    const bodyPath = fnPath.get('body');
    
    if (!path.isDescendant(bodyPath))
        return null;
    
    return bodyPath;
};

export const fix = (path, {name}) => {
    const declaration = template.ast(`const ${name} = ${path.toString()};`);
    const bodyPath = getExpressionBodyArrow(path);
    
    if (bodyPath) {
        replaceWith(path, identifier(name));
        replaceWith(bodyPath, blockStatement([declaration, returnStatement(bodyPath.node)]));
        
        return;
    }
    
    insertBefore(path.getStatementParent(), declaration);
    replaceWith(path, identifier(name));
};

const getRejection = (name, taken) => {
    if (!name)
        return 'empty';
    
    if (taken.has(name))
        return 'taken';
    
    if (isPadded(name, taken))
        return 'padded';
    
    return isVague(name.split(/(?=[A-Z])/)) ? 'vague' : null;
};

export const reason = async (places, overrides = {}) => {
    const {
        generateOnce,
        retryBudget = 3,
        trace,
    } = overrides;
    
    const names = new Map();
    const chosenThisRun = new Set();
    
    for (const {position, message} of places) {
        const {
            chainSource,
            lastMethod,
            contextLines,
            existingNames,
        } = message;
        
        const key = `${position.line}:${position.column}`;
        const taken = new Set([...existingNames, ...chosenThisRun]);
        let chosen = null;
        let vagueName = null;
        const rejected = new Set();
        const attempts = [];
        
        for (let attempt = 0; attempt < retryBudget; ++attempt) {
            const prompt = buildPrompt({
                contextLines,
                chainSource,
                lastMethod,
                avoid: [...taken],
                rejected: [...rejected],
            });
            
            const {name} = await generateOnce({
                prompt,
                attempt,
                maxTokens: MAX_NAME_TOKENS,
            });
            
            const rejection = getRejection(name, taken);
            
            attempts.push({
                prompt,
                reply: name,
                rejected: rejection,
            });
            
            if (!rejection) {
                chosen = name;
                break;
            }
            
            if (name)
                rejected.add(name);
            
            if (rejection === 'vague')
                vagueName ||= name;
        }
        
        chosen ||= vagueName;
        
        trace?.({
            code: chainSource,
            source: 'model',
            attempts,
            name: chosen,
        });
        
        if (!chosen)
            continue;
        
        chosenThisRun.add(chosen);
        names.set(key, chosen);
    }
    
    return names;
};
