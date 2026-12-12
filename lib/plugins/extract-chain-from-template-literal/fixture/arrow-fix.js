const basic = (name, pass) => {
    const encodedString = Buffer
        .from(`${name}:${pass}`)
        .toString('base64');
    return `Basic ${encodedString}`;
};
