import process from 'node:process';
import {relative} from 'node:path';
import _fastGlob from 'fast-glob';
import createIgnore from 'ignore';

const EXTENSIONS = [
    'js',
    'jsx',
    'ts',
    'tsx',
];

const PATTERN = `**/*.{${EXTENSIONS.join(',')}}`;

const IGNORE = [
    '**/node_modules/**',
    '**/.git/**',
    '**/dist/**',
];

const EXTENSION = RegExp(`\\.(${EXTENSIONS.join('|')})$`);
const isDirectPath = (path) => EXTENSION.test(path);

export const walkFiles = async (paths, overrides = {}) => {
    const {
        fastGlob = _fastGlob,
        ignore = [],
    } = overrides;
    
    const directFiles = paths.filter(isDirectPath);
    const transformPath = (path) => `${path}/${PATTERN}`;
    const checkPath = (path) => !isDirectPath(path);
    
    const directoryPatterns = paths
        .filter(checkPath)
        .map(transformPath);
    
    const globbed = directoryPatterns.length
        ? await fastGlob(directoryPatterns, {
            ignore: IGNORE,
            onlyFiles: true,
            unique: true,
        })
        : [];
    
    const files = [...directFiles, ...globbed];
    
    const isIncluded = createIsIncluded(ignore);
    
    return files
        .filter(isSupportedFile)
        .filter(isIncluded)
        .sort();
};

const isSupportedFile = (file) => !file.includes('/fixture/');

const createIsIncluded = (patterns) => {
    const ignorer = createIgnore().add(patterns);
    
    return (file) => {
        const name = relative(process.cwd(), file);
        
        return name.startsWith('..') || !ignorer.ignores(name);
    };
};
