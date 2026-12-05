import {table} from 'table';

const createRow = (config) => (name) => [name, config[name]];

export const showConfig = (config) => {
    const data = Object
        .keys(config)
        .map(createRow(config));
    
    return table(data);
};
