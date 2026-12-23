const isSet = (a, b) => a
    .listeners(b)
    .filter((a) => a.name === '__keypress')
    .length;
