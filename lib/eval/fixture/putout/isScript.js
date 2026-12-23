export const getScriptBlocks = ({text, parserServices}) => {
    const fragment = parserServices.getDocumentFragment();
    
    return fragment.children
        .filter(({type, name}) => type === 'VElement' && name === 'script')
        .filter(hasContent)
        .map(createBlockElementText(text));
};
