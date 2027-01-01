import process from 'node:process';
import {
    dirname,
    relative,
    resolve,
} from 'node:path';
import _fastGlob from 'fast-glob';
import createIgnore from 'ignore';
import {readConfig as _readConfig} from '#cli-read-config';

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
        readConfig = _readConfig,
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
    
    const cwd = process.cwd();
    const configs = new Map([
        [
            cwd, {
                ignore,
            },
        ],
    ]);
    
    const getConfig = (dir) => {
        if (!configs.has(dir))
            configs.set(dir, readConfig(dir));
        
        return configs.get(dir);
    };
    
    const isIncluded = createIsIncluded(getConfig);
    
    return files
        .filter(isSupportedFile)
        .filter(isIncluded)
        .sort();
};

const isSupportedFile = (file) => !file.includes('/fixture/');

const getParents = (file) => {
    const parents = [];
    let current = resolve(file);
    
    while (current !== dirname(current)) {
        current = dirname(current);
        parents.push(current);
    }
    
    return parents;
};

const createIsIncluded = (getConfig) => (file) => {
    const isIgnored = (dir) => {
        const {ignore = []} = getConfig(dir);
        const name = relative(dir, resolve(file));
        
        return createIgnore()
            .add(ignore)
            .ignores(name);
    };
    
    return !getParents(file).some(isIgnored);
};
