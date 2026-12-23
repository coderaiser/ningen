const isSupportedName = createTypeChecker([
    ['-', isEmpty],
    ['-', (name) => /^[A-Z].+$/.test(name)],
    ['-', isIgnored],
    ['+: -> +'],
]);
