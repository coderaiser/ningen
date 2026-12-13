const dir = segments
    .slice(0, -1)
    .join('/');
const join = (path = `/${dir}`) => path;
