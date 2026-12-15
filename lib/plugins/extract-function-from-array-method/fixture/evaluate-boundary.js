const hooksOf = (page) => page.evaluate(() => globalThis.__hooks.map(([name]) => name));
