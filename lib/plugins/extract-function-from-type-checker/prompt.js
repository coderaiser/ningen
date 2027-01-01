import {buildShots} from '#shots';

export const buildPrompt = ({checker = 'createTypeChecker', contextLines, arrowSource, avoid = [], rejected = [], examples = []}) => [
    `Name the inline arrow passed to '${checker}' below.`,
    'This callback returns true or false to decide whether a node matches.',
    'Name it like a predicate, starting with is/has/can/matches.',
    'Examples: isEvaluateMethodName, hasIdentifierId, isTableImport.',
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
