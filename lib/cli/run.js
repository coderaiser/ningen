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
        log,
        writeTrace,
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
            writeTrace,
            generateOnce: resolvedGenerateOnce,
        });
    
    return await runReport(files, {
        readFile,
        log,
        report,
        formatter,
        formatterOptions,
        writeTrace,
        generateOnce: resolvedGenerateOnce,
    });
};

const createTrace = (writeTrace, path) => writeTrace && ((entry) => writeTrace({
    path,
    ...entry,
}));

const runFix = async (files, overrides) => {
    const {
        readFile,
        writeFile,
        log,
        report,
        formatter,
        formatterOptions,
        generateOnce,
        writeTrace,
    } = overrides;
    
    for (const [index, file] of files.entries()) {
        const source = readFile(file);
        const {code, places} = await ningen(source, {
            fix: true,
            generateOnce,
            isTS: isTSFile(file),
            retryBudget: RETRY_BUDGET,
            trace: createTrace(writeTrace, file),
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

const runReport = async (files, overrides) => {
    const {
        readFile,
        log,
        report,
        formatter,
        formatterOptions,
        generateOnce,
        writeTrace,
    } = overrides;
    
    let foundPlaces = false;
    
    for (const [index, file] of files.entries()) {
        const source = readFile(file);
        const {places} = await ningen(source, {
            fix: false,
            generateOnce,
            isTS: isTSFile(file),
            retryBudget: RETRY_BUDGET,
            trace: createTrace(writeTrace, file),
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

export const RETRY_BUDGET = 10;

export const createGenerateOnce = ({loadSession}) => async ({prompt, attempt = 0, maxTokens}) => {
    const session = await loadSession();
    const temperature = TEMPERATURE_BY_ATTEMPT[attempt];
    
    session.resetChatHistory();
    
    const reply = await session.prompt(prompt, {
        maxTokens,
        temperature,
    });
    
    const name = reply.trim();
    
    return {
        name,
    };
};
