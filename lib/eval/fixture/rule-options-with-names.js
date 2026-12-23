const transformRulesOptions = (namesByRule, source) => RULES.map(([name]) => [
    name,
    ['on', {
        names: Object.fromEntries(namesByRule.get(name)),
        source,
    }],
]);
