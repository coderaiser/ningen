import codeframeFormatter from '@putout/formatter-codeframe';
import {walkFiles} from '#walk-files';
import {ningen} from '#ningen';
import {getNamingSession} from '#session';

const EXIT_OK = 0;
const EXIT_FOUND_PLACES = 1;

const TS_EXTENSION = /\.tsx?$/;
const isTSFile = (file) => TS_EXTENSION.test(file);

export const run = async (paths, overrides = {}) => {
    const {
        fix,
        readFile,
        writeFile,
        generateOnce,
        loadSession = getNamingSession,
        log = console.log,
    } = overrides;
    
    const resolvedGenerateOnce = generateOnce || createGenerateOnce({
        loadSession,
    });
    
    const files = await walkFiles(paths);
    
    let foundPlaces = false;
    
    for (const [index, file] of files.entries()) {
        const source = readFile(file);
        const {code, places} = await ningen(source, {
            fix,
            generateOnce: resolvedGenerateOnce,
            isTS: isTSFile(file),
        });
        
        if (places.length)
            foundPlaces = true;
        
        if (fix) {
            writeFile(file, code);
            continue;
        }
        
        const output = codeframeFormatter({
            name: file,
            source,
            places,
            index,
            count: files.length,
            filesCount: files.length,
            errorsCount: places.length,
        });
        
        if (output)
            log(output);
    }
    
    if (fix)
        return EXIT_OK;
    
    return foundPlaces ? EXIT_FOUND_PLACES : EXIT_OK;
};

const MAX_NAME_TOKENS = 16;

const createGenerateOnce = ({loadSession}) => async ({contextLines, arrowSource, method}) => {
    const session = await loadSession();
    const prompt = buildPrompt({
        contextLines,
        arrowSource,
        method,
    });
    
    const reply = await session.prompt(prompt, {
        maxTokens: MAX_NAME_TOKENS,
    });
    
    const name = reply.trim();
    
    return {
        name,
    };
};

const buildPrompt = ({contextLines, arrowSource, method}) => [
    `Name the inline arrow passed to '${method}' below.`,
    `Context: ${contextLines}`,
    `Arrow: ${arrowSource}`,
    'Reply with the identifier only.',
].join('\n');
