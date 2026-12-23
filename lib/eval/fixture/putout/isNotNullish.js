const buildOptions = ({options, ...overrides}) => ({
    ...options,
    ...Object.fromEntries(
        Object
            .entries(overrides)
            .filter(([, value]) => value !== null && !isUndefined(value)),
    ),
});
