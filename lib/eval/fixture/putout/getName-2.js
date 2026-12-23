export const match = () => ({
    'export const __object = ignore(__args)': ({__object}) => {
        const names = new Set(__object.properties.map(({key}) => key.name));
        const diff = TRAVERSER.difference(names);
        
        return diff.size;
    },
});
