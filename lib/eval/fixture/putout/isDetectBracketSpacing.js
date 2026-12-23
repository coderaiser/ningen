export const detectBracketSpacing = (rawSource) => {
    const matches = rawSource.match(/\{[^{}]*\}/g) || [];
    const spaced = matches.filter((a) => /^\{\s/.test(a));
    
    return spaced.length > matches.length - spaced.length;
};
