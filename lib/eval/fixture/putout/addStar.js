function addGlobs(processor) {
    const {files} = processor;
    const winFiles = maybeArray(files).map((a) => `**/${a}`);
    
    return {
        ...processor,
        isMatch: picomatch(winFiles, {
            dot: true,
            matchBase: true,
        }),
    };
}
