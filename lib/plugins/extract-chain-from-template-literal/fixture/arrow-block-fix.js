const parentOf = (segments) => {
    const dir = segments
        .slice(0, -1)
        .join('/');
    return `/${dir}`;
};
