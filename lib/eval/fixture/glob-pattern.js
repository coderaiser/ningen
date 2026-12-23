export const findPatterns = (directories) => {
    const patterns = directories.map((path) => `${path}/${PATTERN}`);
    return patterns;
};
