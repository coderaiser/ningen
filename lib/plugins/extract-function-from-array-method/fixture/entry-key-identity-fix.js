const createEntry = (name) => [name, config[name]];
const data = Object.fromEntries(
    Object
        .keys(config)
        .map(createEntry),
);
