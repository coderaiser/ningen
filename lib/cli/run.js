import process from 'node:process';
import {tryToCatch} from 'try-to-catch';
import {getFormatter} from '@putout/engine-reporter/formatter';
import {initReport} from '@putout/engine-reporter/report';
import {walkFiles} from '#walk-files';
import {ningen} from '#ningen';
import {getNamingSession} from '#session';

const EXIT_OK = 0;
const EXIT_FOUND_PLACES = 1;

const PROGRESS_BAR_COLOR = '#7C3AED';
const DEFAULT_FORMATTER = ['progress-bar', {
    color: PROGRESS_BAR_COLOR,
}];

const TS_EXTENSION = /\.tsx?$/;
const isTSFile = (file) => TS_EXTENSION.test(file);

export const run = async (paths, overrides = {}) => {
    const {
        fix,
        format = DEFAULT_FORMATTER,
        readFile,
        writeFile,
        generateOnce,
        loadSession = getNamingSession,
        log = console.log,
        exitProcess = process.exit,
    } = overrides;
    
    const resolvedGenerateOnce = generateOnce || createGenerateOnce({
        loadSession,
    });
    
    const files = await walkFiles(paths);
    
    const exitOnFormatterError = (a, error) => {
        log(error.message);
        exitProcess(1);
        
        throw error;
    };
    
    const [error, formatterTuple] = await tryToCatch(getFormatter, format, exitOnFormatterError);
    
    if (error)
        return EXIT_OK;
    
    const [formatter, formatterOptions] = formatterTuple;
    const report = initReport();
    
    if (fix)
        return await runFix(files, {
            readFile,
            writeFile,
            log,
            report,
            formatter,
            formatterOptions,
            generateOnce: resolvedGenerateOnce,
        });
    
    return await runReport(files, {
        readFile,
        log,
        report,
        formatter,
        formatterOptions,
        generateOnce: resolvedGenerateOnce,
    });
};

const runFix = async (files, {readFile, writeFile, log, report, formatter, formatterOptions, generateOnce}) => {
    for (const [index, file] of files.entries()) {
        const source = readFile(file);
        const {code, places} = await ningen(source, {
            fix: true,
            generateOnce,
            isTS: isTSFile(file),
            retryBudget: RETRY_BUDGET,
        });
        
        writeFile(file, code);
        
        const output = await report(formatter, {
            name: file,
            source,
            places,
            index,
            count: files.length,
            formatterOptions,
        });
        
        if (output)
            log(output);
    }
    
    return EXIT_OK;
};

const runReport = async (files, {readFile, log, report, formatter, formatterOptions, generateOnce}) => {
    let foundPlaces = false;
    
    for (const [index, file] of files.entries()) {
        const source = readFile(file);
        const {places} = await ningen(source, {
            fix: false,
            generateOnce,
            isTS: isTSFile(file),
            retryBudget: RETRY_BUDGET,
        });
        
        if (places.length)
            foundPlaces = true;
        
        const output = await report(formatter, {
            name: file,
            source,
            places,
            index,
            count: files.length,
            formatterOptions,
        });
        
        if (output)
            log(output);
    }
    
    return foundPlaces ? EXIT_FOUND_PLACES : EXIT_OK;
};

const MAX_NAME_TOKENS = 16;

const TEMPERATURE_BY_ATTEMPT = [
    0,
    0.3,
    0.5,
    0.7,
    0.8,
    0.9,
    1,
    1.1,
    1.2,
    1.3,
];

const RETRY_BUDGET = 10;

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
};

const createGenerateOnce = ({loadSession}) => async ({contextLines, arrowSource, method, attempt = 0}) => {
    const session = await loadSession();
    
    const prompt = buildPrompt({
        contextLines,
        arrowSource,
        method,
    });
    
    const temperature = TEMPERATURE_BY_ATTEMPT[attempt];
    
    session.resetChatHistory();
    
    const reply = await session.prompt(prompt, {
        maxTokens: MAX_NAME_TOKENS,
        temperature,
    });
    
    const name = reply.trim();
    
    return {
        name,
    };
};

const buildPrompt = ({contextLines, arrowSource, method}) => [
    `Name the inline arrow passed to '${method}' below.`,
    METHOD_GUIDANCE[method],
    `Context: ${contextLines}`,
    `Arrow: ${arrowSource}`,
    'The verb always comes first, then the noun: write checkPath, never pathCheck.',
    'Never reuse the arrow own parameter name as the identifier.',
    'Reply with the identifier only, no punctuation, no explanation.',
].join('\n');
