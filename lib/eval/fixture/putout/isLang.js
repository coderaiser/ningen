function isTS({attributes}) {
    const lang = attributes.find(({key}) => key.name === 'lang');
    
    return TS_LANGS.has(lang?.value?.value);
}
