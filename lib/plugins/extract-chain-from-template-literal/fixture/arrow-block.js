const parentOf = (segments) => {
    return `/${segments.slice(0, -1).join('/')}`;
};
