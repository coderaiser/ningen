const findRulesOptions = (source) => Object.fromEntries(RULES.map(([name]) => [
    name,
    ['on', {
        source,
    }],
]));
