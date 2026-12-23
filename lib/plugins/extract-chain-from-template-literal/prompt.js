export const buildPrompt = ({contextLines, chainSource, lastMethod, avoid = [], rejected = []}) => [
    'Name a variable that holds the value of a chained expression, currently inlined inside a template literal.',
    'It is a derived value (a transformed string, path segment, computed piece of data), not a predicate.',
    'Never start the name with is/has/can/should/will.',
    lastMethod && `The chain ends with a call to '.${lastMethod}(...)'.`,
    `Context: ${contextLines}`,
    `Expression: ${chainSource}`,
    'Pick a short, concrete noun (or noun phrase) describing what the value represents, e.g. dir, parentPath, baseName.',
    avoid.length && `These names are already taken, pick a different, more specific one: ${avoid.join(', ')}.`,
    rejected.length && `You already answered ${rejected.join(', ')}, which is taken. Add a word that tells this one apart.`,
    'Reply with the identifier only, no punctuation, no explanation.',
]
    .filter(Boolean)
    .join('\n');
