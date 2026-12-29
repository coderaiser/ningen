import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tryCatch} from 'try-catch';

const NAME = '.ningen.json';
const read = (path) => readFileSync(path, 'utf8');

export const readConfig = (dir, overrides = {}) => {
    const {readFile = read} = overrides;
    const [readError, source] = tryCatch(readFile, join(dir, NAME));
    
    if (readError?.code === 'ENOENT')
        return {};
    
    if (readError)
        throw readError;
    
    const [parseError, config] = tryCatch(JSON.parse, source);
    
    if (parseError)
        throw Error(`${NAME}: ${parseError.message}`);
    
    return config;
};
