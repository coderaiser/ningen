const kept = page.evaluate(() => {
    return items.filter((x) => x > 0);
});
