import {readFileSync} from 'node:fs';
import {relative} from 'node:path';
import {tryCatch} from 'try-catch';
import {walkFiles} from '#walk-files';
import {collectExamples} from '#style';

const isTSFile = (file) => /\.tsx?$/.test(file);
const read = (file) => readFileSync(file, 'utf8');

export const collectProjectExamples = async (dir, overrides = {}) => {
    const {
        walk = walkFiles,
        readFile = read,
    } = overrides;
    
    const files = await walk([dir]);
    
    const toExamples = (file) => {
        const [, examples = []] = tryCatch(collectExamples, readFile(file), {
            isTS: isTSFile(file),
        });
        
        const addFile = (example) => ({
            ...example,
            file: relative(dir, file),
        });
        
        return examples.map(addFile);
    };
    
    return files.flatMap(toExamples);
};
