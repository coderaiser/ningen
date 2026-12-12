function parentOf(path) {
    const segments = path.split('/');
    return `/${segments.slice(0, -1).join('/')}`;
}
