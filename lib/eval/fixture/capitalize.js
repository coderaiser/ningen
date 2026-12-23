const toCamel = (words) =>
    words[0].toLowerCase() +
    words
        .slice(1)
        .map((name) => name[0].toUpperCase() + name.slice(1))
        .join('');
