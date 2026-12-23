import yargsParser from 'yargs-parser';

const {isArray} = Array;
const maybeLast = (a) => isArray(a) ? a.pop() : a;

export const argvConfig = {
    configuration: {
        'strip-aliased': true,
        'strip-dashed': true,
    },
    coerce: {
        format: maybeLast,
    },
    boolean: ['fix', 'trace'],
    string: ['format'],
    alias: {
        format: 'f',
    },
    default: {
        fix: false,
        trace: false,
    },
};

export const parseArgs = (argv) => {
    const {
        fix,
        format,
        trace,
        _: paths,
    } = yargsParser(argv, argvConfig);
    
    return {
        fix,
        format,
        trace,
        paths,
    };
};
