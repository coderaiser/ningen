import {buildShots} from '#shots';

const SORT_GUIDANCE = [
    'This callback compares two items to order them.',
    'Name it after what it compares, starting with compare.',
    'Examples: compareByAge, compareNames.',
].join(' ');

const REPLACE_GUIDANCE = [
    'This callback returns the text that replaces a match.',
    'Name it after the replacement. Examples: replaceWithUpperCase, escapeSymbol.',
].join(' ');

const METHOD_GUIDANCE = {
    filter: [
        'This callback returns true or false to decide whether to keep an item.',
        'Name it like a predicate, starting with is/has/can/matches.',
        'Examples: isActive, hasPermission, matchesQuery.',
    ].join(' '),
    find: [
        'This callback returns true or false to locate one item.',
        'Name it like a predicate, starting with is/has/can/matches.',
        'Examples: isTarget, matchesId, hasOwner.',
    ].join(' '),
    findIndex: [
        'This callback returns true or false to locate the index of one item.',
        'Name it like a predicate, starting with is/has/can/matches.',
        'Examples: isTarget, matchesId.',
    ].join(' '),
    some: [
        'This callback returns true or false, checked against every item.',
        'Name it like a predicate, starting with is/has/can/matches.',
        'Examples: isExpired, hasError.',
    ].join(' '),
    every: [
        'This callback returns true or false, checked against every item.',
        'Name it like a predicate, starting with is/has/can/matches.',
        'Examples: isValid, isPositive.',
    ].join(' '),
    map: [
        'This callback transforms each item into a new value.',
        'It is not a predicate: never start with is/has/can/should/will.',
        'Name it like a transformation. Examples: toLabel, extractId, formatDate, buildRow.',
    ].join(' '),
    flatMap: [
        'This callback transforms each item into zero or more new values.',
        'It is not a predicate: never start with is/has/can/should/will.',
        'Name it like a transformation. Examples: expandTags, splitLines.',
    ].join(' '),
    forEach: [
        'This callback performs a side effect for each item; it returns nothing.',
        'It is not a predicate: never start with is/has/can/should/will.',
        'Name it like an action. Examples: logEntry, sendNotification, printRow.',
    ].join(' '),
    reduce: [
        'This callback combines the result so far with the next item.',
        'Name it after the combination. Examples: addPrice, mergeOptions, collectIds.',
    ].join(' '),
    sort: SORT_GUIDANCE,
    toSorted: SORT_GUIDANCE,
    replace: REPLACE_GUIDANCE,
    replaceAll: REPLACE_GUIDANCE,
};

export const buildPrompt = ({contextLines, arrowSource, method, avoid = [], rejected = [], examples = []}) => [
    `Name the inline arrow passed to '${method}' below.`,
    METHOD_GUIDANCE[method],
    `Context: ${contextLines}`,
    `Arrow: ${arrowSource}`,
    'The verb always comes first, then the noun: write checkPath, never pathCheck.',
    'Never reuse the arrow own parameter name as the identifier.',
    avoid.length && `These names are already taken, pick a different, more specific one: ${avoid.join(', ')}.`,
    rejected.length && `You already answered ${rejected.join(', ')}, which is not accepted. Give a different name.`,
    ...examples.length
        ? buildShots({
            examples,
            arrowSource,
        })
        : ['Reply with the identifier only, no punctuation, no explanation.'],
]
    .filter(Boolean)
    .join('\n');
