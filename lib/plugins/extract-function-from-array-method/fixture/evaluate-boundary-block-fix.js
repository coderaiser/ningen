const kept = page.evaluate(() => {
    const isPositive = (x) => x > 0;
    return items.filter(isPositive);
});
