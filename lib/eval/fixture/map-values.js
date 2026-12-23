const takenNames = (namesByRule) => [...namesByRule.values()].flatMap((map) => [
    ...map.values(),
]);
