function parentOf(path) {
    const segments = path.split('/');
    const dir = segments
        .slice(0, -1)
        .join('/');
    
    return `/${dir}`;
}
