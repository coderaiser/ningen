export const sortSources = (files) => files
    .filter((file) => !file.includes('/fixture/'))
    .sort();
