export const branch = async (rawSource) => {
    const blocks = await getBlocks(rawSource);
    
    return blocks.map(({source, startLine, extension}) => ({
    source,
    startLine,
    extension,
}));
};
