import yargsParser from 'yargs-parser';

const {isArray} = Array;
const maybeFirst = (a) => isArray(a) ? a.pop() : a;

export const argvConfig = {
    configuration: {
        'strip-aliased': true,
        'strip-dashed': true,
    },
    coerce: {
        format: maybeFirst,
    },
    boolean: ['fix'],
    string: ['format'],
    alias: {
        format: 'f',
    },
    default: {
        fix: false,
    },
};

export const parseArgs = (argv) => {
    const {
        fix,
        format,
        _: paths,
    } = yargsParser(argv, argvConfig);
    
    return {
        fix,
        format,
        paths,
    };
};
