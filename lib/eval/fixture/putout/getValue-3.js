export const replace = () => ({
    'jsonb_extract_path_text(__args)': ({__args}) => {
        const [, ...list] = __args;
        const values = list.map(({value}) => value);
        
        __args.splice(1, list.length - 1);
        
        setLiteralValue(__args[1], `$.${values.join('.')}`);
        
        return '__json_extract(__args)';
    },
});
