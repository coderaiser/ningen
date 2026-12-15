const hooksOf = (page) => page.evaluate(() => {
    const extractId = ([name]) => name;
    return globalThis.__hooks.map(extractId);
});
