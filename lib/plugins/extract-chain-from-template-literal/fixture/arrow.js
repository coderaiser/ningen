const basic = (name, pass) => `Basic ${Buffer
    .from(`${name}:${pass}`)
    .toString('base64')}`;
