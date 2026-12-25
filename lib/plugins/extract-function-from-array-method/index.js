import {
    operator,
    types,
    template,
} from 'putout';
import {pickExamples} from '#style';
import {checkName} from '#kind';
import {simpleNameOf} from '#simple';
import {hasUntypedParams} from '#typed';
import {buildPrompt} from './prompt.js';

const MAX_NAME_TOKENS = 16;

const filterDeclarations = (stmt) => stmt.node.declarations;
const isIdentifierNameMatch = (name) => ({id}) => isIdentifier(id) && id.name === name;

const {extractExpression} = template;

const isIdentifierAndMatches = (paramNames) => (el, i) => isIdentifier(el) && el.name === paramNames[i];

const {
    compare,
    createTypeChecker,
    getBinding,
    getBindingPath,
    getTemplateValues,
    insertAfter,
    replaceWith,
} = operator;

const {
    callExpression,
    identifier,
    isArrayExpression,
    isIdentifier,
    isObjectPattern,
    isObjectProperty,
    isVariableDeclaration,
    isImportDeclaration,
    blockStatement,
    returnStatement,
} = types;

const EVALUATE_METHODS = new Set([
    'evaluate',
    'evaluateHandle',
    '$eval',
    '$$eval',
]);

const isEvaluateMethodName = ({name}) => EVALUATE_METHODS.has(name);

const isEvaluateCall = createTypeChecker([
    ['-: node.callee -> !MemberExpression'],
    ['-: node.callee.property -> !Identifier'],
    ['+: node.callee.property', isEvaluateMethodName],
]);

const isEvaluateCallback = (path) => {
    if (!path.isFunction())
        return false;
    
    const {parentPath} = path;
    
    if (!parentPath?.isCallExpression())
        return false;
    
    if (!isEvaluateCall(parentPath))
        return false;
    
    return parentPath.node.arguments.includes(path.node);
};

const evaluateBoundaryOf = (path) => path.findParent(isEvaluateCallback);

const blockBodyOf = (fnPath) => {
    const bodyPath = fnPath.get('body');
    
    if (bodyPath.isBlockStatement())
        return bodyPath;
    
    fnPath.node.body = blockStatement([
        returnStatement(bodyPath.node),
    ]);
    fnPath.node.expression = false;
    
    return fnPath.get('body');
};

const METHODS = [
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
    'replace',
    'replaceAll',
];

const ARGUMENT_INDEX = {
    replace: 1,
    replaceAll: 1,
};

const PREDICATE_METHODS = new Set([
    'filter',
    'find',
    'findIndex',
    'some',
    'every',
]);

const NEGATED_CALL = '(__a) => !__b(__a)';

const isMemberCall = createTypeChecker([
    '-: node.callee -> !MemberExpression',
    '+: node.callee -> MemberExpression',
]);

const isExpressionArrow = createTypeChecker([
    '-: -> !ArrowFunctionExpression',
    '+: node.body -> !BlockStatement',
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
    'multiply',
    'combine',
    'concat',
    'collect',
    'append',
    'matches',
    'replace',
    'escape',
    'capitalize',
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
    
    const paramNamesChain = paramNames
        .map(capitalize)
        .join('');
    
    return `create${paramNamesChain}Tuple`;
};

const isObjectFromEntriesCallExpression = createTypeChecker([
    ['-: -> !CallExpression'],
    ['-: node.callee -> !MemberExpression'],
    ['-: node.callee.object -> !Identifier'],
    ['-: node.callee.object.name', '!=', 'Object'],
    ['-: node.callee.property -> !Identifier'],
    ['+: node.callee.property.name', '=', 'fromEntries'],
]);

const isObjectFromEntriesCall = (path) => {
    const mapCallPath = path.parentPath;
    const wrapperPath = mapCallPath?.parentPath;
    
    if (!wrapperPath || !isObjectFromEntriesCallExpression(wrapperPath))
        return false;
    
    return wrapperPath.node.arguments[0] === mapCallPath.node;
};

const entryNameIfApplicable = (arrow, isEntryContext) => {
    if (!isEntryContext)
        return null;
    
    if (!isArrayExpression(arrow.body))
        return null;
    
    if (arrow.body.elements.length !== 2)
        return null;
    
    const paramNames = flatParamNames(arrow.params);
    
    if (!paramNames || paramNames.length !== 1)
        return null;
    
    return 'createEntry';
};

const isTableImportSpecifier = createTypeChecker([
    ['-: -> !ImportSpecifier'],
    ['-: node.imported.name', '!=', 'table'],
    ['+: parentPath.node.source.value', '=', 'table'],
]);

const calleeResolvesToTableImport = (path) => isTableImportSpecifier(getBindingPath(path, path.node.callee.name));

const isTableCallExpression = createTypeChecker([
    ['-: -> !CallExpression'],
    ['-: node.callee -> !Identifier'],
    ['+', calleeResolvesToTableImport],
]);

const isFirstArgOfTableCall = (refPath) => {
    const {parentPath} = refPath;
    
    if (!parentPath || !isTableCallExpression(parentPath))
        return false;
    
    return parentPath.node.arguments[0] === refPath.node;
};

const isTableRowsCall = (path) => {
    const mapCallPath = path.parentPath;
    
    if (isFirstArgOfTableCall(mapCallPath))
        return true;
    
    const declaratorPath = mapCallPath.parentPath;
    
    if (!declaratorPath?.isVariableDeclarator())
        return false;
    
    const {id} = declaratorPath.node;
    
    if (!isIdentifier(id))
        return false;
    
    const binding = declaratorPath.scope.getBinding(id.name);
    
    return binding.referencePaths.some(isFirstArgOfTableCall);
};

const rowNameIfApplicable = (arrow, isRowContext) => {
    if (!isRowContext)
        return null;
    
    if (!isArrayExpression(arrow.body))
        return null;
    
    if (arrow.body.elements.length !== 2)
        return null;
    
    const paramNames = flatParamNames(arrow.params);
    
    if (!paramNames || paramNames.length !== 1)
        return null;
    
    return 'createRow';
};

const negatedCalleeNameOf = (arrow, method) => {
    if (!PREDICATE_METHODS.has(method))
        return null;
    
    if (!compare(arrow, NEGATED_CALL))
        return null;
    
    const {__a, __b} = getTemplateValues(arrow, NEGATED_CALL);
    
    if (!isIdentifier(__b) || __b.name === __a.name)
        return null;
    
    return __b.name;
};

const mechanicalNameOf = (arrow, method, isEntryContext, isRowContext) => {
    const callee = negatedCalleeNameOf(arrow, method);
    
    if (callee)
        return `not(${callee})`;
    
    return tupleNameIfApplicable(arrow) || entryNameIfApplicable(arrow, isEntryContext) || rowNameIfApplicable(arrow, isRowContext);
};

const methodOf = (path) => path.parentPath.node.callee.property.name;

const isOwnBinding = (path, binding) => path.isAncestor(binding.path);

const findFreeNames = (path) => {
    const programScope = path.scope.getProgramParent();
    const free = new Set();
    
    path.traverse({
        Identifier(idPath) {
            if (!idPath.isReferencedIdentifier())
                return;
            
            const {name} = idPath.node;
            const binding = getBinding(path, name);
            
            if (!binding)
                return;
            
            if (binding.scope === programScope)
                return;
            
            if (isOwnBinding(path, binding))
                return;
            
            free.add(name);
        },
    });
    
    return [...free];
};

const hasTopLevelDeclaration = (program, name) => program.get('body')
    .filter(isVariableDeclaration)
    .flatMap(filterDeclarations)
    .some(isIdentifierNameMatch(name));

const insertAfterLastImport = (program, node) => {
    const body = program.get('body');
    const lastImport = body
        .toReversed()
        .find(isImportDeclaration);
    
    if (lastImport) {
        insertAfter(lastImport, node);
        return;
    }
    
    program.unshiftContainer('body', node);
};

const insertDeclaration = (target, node) => {
    if (target.isProgram()) {
        insertAfterLastImport(target, node);
        return;
    }
    
    target.unshiftContainer('body', node);
};

const isNamedFunctionPath = (path) => {
    if (path.isFunctionDeclaration() && isIdentifier(path.node.id))
        return true;
    
    if (!path.isVariableDeclarator())
        return false;
    
    return isIdentifier(path.node.id) && path.get('init').isFunction();
};

const enclosingNameOf = (path) => {
    const fnPath = path.findParent(isNamedFunctionPath);
    
    if (!fnPath)
        return null;
    
    return fnPath.node.id.name;
};

const buildPlaceRecord = (path, source) => ({
    method: methodOf(path),
    contextLines: statementContextOf(path, source),
    arrowSource: path.toString(),
    enclosingName: enclosingNameOf(path),
    simpleName: simpleNameOf(path.toString(), methodOf(path)),
    existingNames: [
        ...Object.keys(
            path.scope
                .getProgramParent()
                .getAllBindings(),
        ),
        ...flatParamNames(path.node.params) || [],
        ...findFreeNames(path),
    ],
    mechanicalName: mechanicalNameOf(
        path.node,
        methodOf(path),
        isObjectFromEntriesCall(path),
        isTableRowsCall(path),
    ),
});

const losesTypes = (path) => hasUntypedParams(path) || Boolean(findFreeNames(path).length);

export const traverse = ({push, options = {}}) => ({
    CallExpression(path) {
        if (!isMemberCall(path))
            return;
        
        const {node} = path;
        const method = node.callee.property.name;
        
        if (!METHODS.includes(method))
            return;
        
        const index = ARGUMENT_INDEX[method] || 0;
        
        if (!node.arguments[index])
            return;
        
        const arg = path.get(`arguments.${index}`);
        
        if (!isExpressionArrow(arg))
            return;
        
        const {names, isTS} = options;
        
        if (isTS && losesTypes(arg))
            return;
        
        if (!names) {
            push(arg);
            return;
        }
        
        if (!arg.node.loc)
            return;
        
        const name = names[positionKeyOf(arg)];
        
        if (name)
            push(arg, {
                name,
            });
    },
});

export const report = (path, {name, options} = {}) => {
    if (!name)
        return buildPlaceRecord(path, options?.source);
    
    const method = methodOf(path);
    const callee = negatedCalleeNameOf(path.node, method);
    
    if (callee)
        return `Inline arrow passed to '${method}' — replace with 'not(${callee})'`;
    
    return `Inline arrow passed to '${method}' — extract and name it '${name}'`;
};

export const fix = (path, {name}) => {
    const callee = negatedCalleeNameOf(path.node, methodOf(path));
    
    if (callee) {
        replaceWith(path, callExpression(identifier('not'), [
            identifier(callee),
        ]));
        
        return;
    }
    
    const freeNames = findFreeNames(path);
    const boundary = evaluateBoundaryOf(path);
    const target = boundary ? blockBodyOf(boundary) : path.scope.getProgramParent().path;
    const alreadyDeclared = hasTopLevelDeclaration(target, name);
    
    if (freeNames.length) {
        const params = freeNames.join(', ');
        
        if (!alreadyDeclared)
            insertDeclaration(target, template.ast(`const ${name} = (${params}) => ${path.toString()};`));
        
        replaceWith(path, extractExpression(template.ast(`${name}(${params});`)));
        
        return;
    }
    
    if (!alreadyDeclared)
        insertDeclaration(target, template.ast(`const ${name} = ${path.toString()};`));
    
    replaceWith(path, identifier(name));
};

const altWord = (n) => n === 2 ? 'Alt' : `Alt${n - 1}`;

const disambiguate = (name, taken, enclosingName) => {
    if (enclosingName) {
        const qualified = `${name}In${capitalize(enclosingName)}`;
        
        if (!taken.has(qualified))
            return qualified;
    }
    
    let n = 2;
    let candidate = `${name}${altWord(n)}`;
    
    while (taken.has(candidate)) {
        ++n;
        candidate = `${name}${altWord(n)}`;
    }
    
    return candidate;
};

const getRejection = (name, options) => {
    if (!isVerbName(name))
        return 'not a verb';
    
    return checkName(name, options);
};

const GETTER_METHODS = new Set([
    'map',
    'flatMap',
]);

const toVerbName = (name, method) => {
    if (!name || isVerbName(name))
        return name;
    
    const reordered = reorderVerbFirst(name);
    
    if (isVerbName(reordered) || !GETTER_METHODS.has(method))
        return reordered;
    
    return `get${capitalize(name)}`;
};

export const reason = async (places, overrides = {}) => {
    const {
        generateOnce,
        retryBudget = 3,
        trace,
        examples = [],
    } = overrides;
    
    const names = new Map();
    const chosenThisRun = new Set();
    const simpleSources = new Map();
    
    for (const {position, message} of places) {
        const {
            arrowSource,
            method,
            existingNames,
            mechanicalName,
            enclosingName,
            simpleName,
        } = message;
        
        const key = `${position.line}:${position.column}`;
        
        if (mechanicalName) {
            trace?.({
                code: arrowSource,
                source: 'mechanical',
                attempts: [],
                name: mechanicalName,
            });
            chosenThisRun.add(mechanicalName);
            names.set(key, mechanicalName);
            continue;
        }
        
        const existing = new Set(existingNames);
        const isRepeat = simpleSources.get(simpleName) === arrowSource;
        
        if (simpleName && !existing.has(simpleName) && (isRepeat || !chosenThisRun.has(simpleName))) {
            trace?.({
                code: arrowSource,
                source: 'mechanical',
                attempts: [],
                name: simpleName,
            });
            simpleSources.set(simpleName, arrowSource);
            chosenThisRun.add(simpleName);
            names.set(key, simpleName);
            continue;
        }
        
        const taken = new Set([...existingNames, ...chosenThisRun]);
        let chosen = null;
        let lastOwnDuplicate = null;
        let vagueName = null;
        const rejected = new Set();
        const attempts = [];
        
        const shots = pickExamples(examples, {
            arrowSource,
            method,
        });
        
        for (let attempt = 0; attempt < retryBudget; ++attempt) {
            const prompt = buildPrompt({
                contextLines: message.contextLines,
                arrowSource,
                method,
                avoid: [...taken],
                rejected: [...rejected],
                examples: shots,
            });
            
            const {name} = await generateOnce({
                prompt,
                attempt,
                maxTokens: MAX_NAME_TOKENS,
            });
            
            const candidate = toVerbName(name, method);
            
            const rejection = getRejection(candidate, {
                taken,
                method,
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
            
            if (candidate)
                rejected.add(candidate);
            
            if (rejection === 'taken' && !existing.has(candidate))
                lastOwnDuplicate = candidate;
            
            if (rejection === 'vague')
                vagueName ||= candidate;
        }
        
        chosen ||= vagueName;
        
        if (!chosen && lastOwnDuplicate)
            chosen = disambiguate(lastOwnDuplicate, taken, enclosingName);
        
        trace?.({
            code: arrowSource,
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
