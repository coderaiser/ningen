import {table} from 'table';

export const showConfig = (config) => {
    const data = Object
        .keys(config)
        .map((name) => [name, config[name]]);

    return table(data);
};
