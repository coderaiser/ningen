import _fastGlob from 'fast-glob';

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
    } = overrides;
    
    const directFiles = paths.filter(isDirectPath);
    const transformPath = (path) => `${path}/${PATTERN}`;
    const checkPath = (path) => !isDirectPath(path);
    
    const directoryPatterns = paths
        .filter(checkPath)
        .map(transformPath);
    
    const globbed = directoryPatterns.length ?
        await fastGlob(directoryPatterns, {
            ignore: IGNORE,
            onlyFiles: true,
            unique: true,
        }) :
        [];
    
    const files = [...directFiles, ...globbed];
    
    return files
        .filter(isSupportedFile)
        .sort();
};

const isSupportedFile = (file) => !file.includes('/fixture/');
