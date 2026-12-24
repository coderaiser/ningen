const PREDICATE_METHODS = new Set([
    'filter',
    'find',
    'findIndex',
    'some',
    'every',
    'createTypeChecker',
]);

const TRANSFORM_METHODS = new Set([
    'map',
    'flatMap',
    'forEach',
]);

const VAGUE_WORDS = new Set([
    'value',
    'items',
    'string',
]);

const NEGATION_WORDS = new Set([
    'not',
    'non',
]);

const PREDICATE_NAME = /^(is|has|can|should|will|match|matches|check|contains|includes|starts|ends|exists)([A-Z]|$)/;
const FLAG_NAME = /^(is|has|can|should|will)[A-Z]/;
const PADDED_NAME = /^(.+?)(Value|Result|Func|Function|New|Custom|Other|Alt\d*)$/;
const NEGATED_ARROW = /=>\s*!/;
const WORD_BOUNDARY = /(?=[A-Z])/;

const wordsOf = (name) => name.split(WORD_BOUNDARY);
const toLowerCase = (word) => word.toLowerCase();
const isVagueWord = (word) => VAGUE_WORDS.has(word.toLowerCase());
const isNegationWord = (word) => NEGATION_WORDS.has(word);

export const isPredicateMethod = (method) => PREDICATE_METHODS.has(method);
export const isVague = (words) => words.every(isVagueWord);

export const isPadded = (name, taken) => {
    const [, stem] = name.match(PADDED_NAME) || [];
    
    return taken.has(stem);
};

const isWrongKind = (name, method) => {
    if (isPredicateMethod(method))
        return !PREDICATE_NAME.test(name);
    
    return TRANSFORM_METHODS.has(method) && FLAG_NAME.test(name);
};

const isWrongNegation = (name, arrowSource) => {
    const hasNegation = wordsOf(name)
        .map(toLowerCase)
        .some(isNegationWord);
    
    return hasNegation && NEGATED_ARROW.test(arrowSource);
};

export const checkName = (name, {method, arrowSource, taken}) => {
    const words = wordsOf(name);
    
    if (words.length < 2)
        return 'one word';
    
    if (isWrongKind(name, method))
        return 'wrong kind';
    
    if (isWrongNegation(name, arrowSource))
        return 'negated';
    
    if (isPadded(name, taken))
        return 'padded';
    
    if (taken.has(name))
        return 'taken';
    
    return isVague(words.slice(1)) ? 'vague' : null;
};
