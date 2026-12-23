export const merge = (rawSource, list) => {
    const [first] = list.filter((a) => !a.indexOf(__yaml_name));
    const source = fromJS(first, __yaml);
    
    return yaml.stringify(parse(source), null, {
        indent: 2,
        lineWidth: Infinity,
    });
};
