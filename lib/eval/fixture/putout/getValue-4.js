export const match = () => ({
    [__yaml]({__object}) {
        const nodeJS = __object.properties.find(isNodeJS);
        
        if (!nodeJS)
            return false;
        
        const {elements} = nodeJS.value;
        const nodeVersions = elements.map(({value}) => value);
        
        return !deepEqual(nodeVersions, defaultVersions);
    },
});
