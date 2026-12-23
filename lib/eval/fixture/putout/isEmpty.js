const isSupportedName = createTypeChecker([
    ['-', (name) => !name],
    ['-', isCapitalized],
    ['-', isIgnored],
    ['+: -> +'],
]);
