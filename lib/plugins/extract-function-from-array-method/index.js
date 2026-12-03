import {
    operator,
    types,
    template,
} from 'putout';

const isIdentifierAndMatches = (paramNames) => (el, i) => isIdentifier(el) && el.name === paramNames[i];

const {
    createTypeChecker,
    insertBefore,
    replaceWith,
} = operator;

const {
    identifier,
    isArrayExpression,
    isIdentifier,
    isObjectPattern,
    isObjectProperty,
} = types;

const METHODS = [
    'filter',
    'map',
    'find',
    'findIndex',
    'some',
    'every',
    'flatMap',
    'forEach',
];

const isSupportedCall = createTypeChecker([
    '-: node.callee -> !MemberExpression',
    '-: node.arguments.0 -> !ArrowFunctionExpression',
    '-: node.arguments.0.body -> BlockStatement',
    '+: -> +',
]);

const positionKeyOf = (path) => {
    const {line, column} = path.node.loc.start;
    return `${line}:${column}`;
};

export const statementContextOf = (path, source, overrides = {}) => {
    const {
        getStatementParent = () => path.getStatementParent(),
    } = overrides;
    
    const stmt = getStatementParent();
    
    return stmt ? source.slice(stmt.node.start, stmt.node.end) : null;
};

const capitalize = (name) => name[0].toUpperCase() + name.slice(1);

const VERB_PREFIXES = new Set([
    'is',
    'has',
    'can',
    'should',
    'will',
    'get',
    'set',
    'make',
    'add',
    'create',
    'build',
    'check',
    'validate',
    'verify',
    'ensure',
    'filter',
    'map',
    'find',
    'search',
    'parse',
    'extract',
    'calculate',
    'compute',
    'convert',
    'transform',
    'format',
    'normalize',
    'sanitize',
    'resolve',
    'generate',
    'render',
    'match',
    'test',
    'starts',
    'ends',
    'contains',
    'includes',
    'read',
    'write',
    'save',
    'load',
    'fetch',
    'send',
    'handle',
    'process',
    'run',
    'apply',
    'remove',
    'merge',
    'sort',
    'group',
    'reduce',
    'flatten',
    'clamp',
    'count',
    'sum',
    'compare',
    'clone',
    'wrap',
    'toggle',
    'enable',
    'disable',
    'update',
]);

const firstWordOf = (name) => {
    const [first] = name.split(/(?=[A-Z])/);
    return first.toLowerCase();
};

export const isVerbName = (name) => VERB_PREFIXES.has(firstWordOf(name));

const splitWords = (name) => name.split(/(?=[A-Z])/);

const toCamel = (words) => 
    words[0].toLowerCase() +
    words
        .slice(1)
        .map(capitalize)
        .join('');

export const reorderVerbFirst = (name) => {
    const words = splitWords(name);
    const hasWordVerbPrefix = (word) => VERB_PREFIXES.has(word.toLowerCase());
    const verbIndex = words.findIndex(hasWordVerbPrefix);
    
    if (verbIndex <= 0)
        return name;
    
    const reordered = [
        words[verbIndex],
        ...words.slice(0, verbIndex),
        ...words.slice(verbIndex + 1),
    ];
    
    return toCamel(reordered);
};

const flatParamNames = (params) => {
    const names = [];
    
    for (const param of params) {
        if (isIdentifier(param)) {
            names.push(param.name);
            continue;
        }
        
        if (!isObjectPattern(param))
            return null;
        
        for (const prop of param.properties) {
            if (!isObjectProperty(prop) || !isIdentifier(prop.value))
                return null;
            
            names.push(prop.value.name);
        }
    }
    
    return names;
};

const tupleNameIfApplicable = (arrow) => {
    if (!isArrayExpression(arrow.body))
        return null;
    
    const paramNames = flatParamNames(arrow.params);
    
    if (!paramNames)
        return null;
    
    const {elements} = arrow.body;
    
    if (elements.length !== paramNames.length)
        return null;
    
    if (!elements.every(isIdentifierAndMatches(paramNames)))
        return null;
    
    return `create${paramNames
        .map(capitalize)
        .join('')}Tuple`;
};

const buildPlaceRecord = (path, source) => ({
    method: path.parentPath.node.callee.property.name,
    contextLines: statementContextOf(path, source),
    arrowSource: path.toString(),
    existingNames: [
        ...Object.keys(
            path.scope
                .getProgramParent()
                .getAllBindings(),
        ),
        ...flatParamNames(path.node.params) || [],
    ],
    mechanicalName: tupleNameIfApplicable(path.node),
});

export const traverse = ({
    push,
    options = {},
}) => ({
    CallExpression(path) {
        if (!isSupportedCall(path))
            return;
        
        const {node} = path;
        const method = node.callee.property.name;
        
        if (!METHODS.includes(method))
            return;
        
        const arg = path.get('arguments.0');
        const {names} = options;
        
        if (!names) {
            push(arg);
            return;
        }
        
        const name = names[positionKeyOf(arg)];
        
        if (name)
            push(arg, {
                name,
            });
    },
});

export const report = (path, {name, options} = {}) => {
    if (!name)
        return buildPlaceRecord(path, options && options.source);
    
    const method = path.parentPath.node.callee.property.name;
    
    return `Inline arrow passed to '${method}' — extract and name it '${name}'`;
};

export const fix = (path, {name}) => {
    const stmt = path.getStatementParent();
    
    insertBefore(stmt, template.ast(`const ${name} = ${path.toString()};`));
    replaceWith(path, identifier(name));
};

export const reason = async (places, overrides = {}) => {
    const {generateOnce, retryBudget = 3} = overrides;
    const names = new Map();
    const chosenThisRun = new Set();
    
    for (const {position, message} of places) {
        const {
            arrowSource,
            method,
            existingNames,
            mechanicalName,
        } = message;
        
        const key = `${position.line}:${position.column}`;
        
        if (mechanicalName) {
            names.set(key, mechanicalName);
            continue;
        }
        
        const taken = new Set([...existingNames, ...chosenThisRun]);
        let chosen = null;
        
        for (let attempt = 0; attempt < retryBudget; ++attempt) {
            const {name} = await generateOnce({
                contextLines: message.contextLines,
                arrowSource,
                method,
                attempt,
            });
            
            const candidate = isVerbName(name) ? name : reorderVerbFirst(name);
            
            if (!taken.has(candidate) && isVerbName(candidate)) {
                chosen = candidate;
                break;
            }
        }
        
        if (!chosen)
            continue;
        
        chosenThisRun.add(chosen);
        names.set(key, chosen);
    }
    
    return names;
};
