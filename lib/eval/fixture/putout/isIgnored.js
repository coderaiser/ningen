const isSupportedName = createTypeChecker([
    ['-', isEmpty],
    ['-', isCapitalized],
    ['-', (name, {ignore}) => ignore.includes(name)],
    ['+: -> +'],
]);
