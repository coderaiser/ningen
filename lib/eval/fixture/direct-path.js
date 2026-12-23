export const findDirectFiles = (paths) => {
    const directFiles = paths.filter((path) => EXTENSION.test(path));
    return directFiles;
};
