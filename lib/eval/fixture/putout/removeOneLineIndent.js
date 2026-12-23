const removeIndent = (a) => a
    .split('\n')
    .map((line) => line.replace('    ', ''))
    .join('\n');
