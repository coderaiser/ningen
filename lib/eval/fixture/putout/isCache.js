export const match = () => ({
    [__yaml]({__object}) {
        return !__object.properties.find((property) => property.key.value === 'cache');
    },
});
