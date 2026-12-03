import fastGlob from 'fast-glob';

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

export const walkFiles = async (paths, {glob = fastGlob} = {}) => {
    const directFiles = paths.filter(isDirectPath);
    const directoryPatterns = paths
        .filter((path) => !isDirectPath(path))
        .map((path) => `${path}/${PATTERN}`);
    
    const globbed = directoryPatterns.length
        ? await glob(directoryPatterns, {
            ignore: IGNORE,
            onlyFiles: true,
            unique: true,
        })
        : [];
    
    const files = [...directFiles, ...globbed];
    
    return files
        .filter(isSupportedFile)
        .sort();
};

const isSupportedFile = (file) => !file.includes('/fixture/');
