export const fix = ({path, vars}) => {
    path.node.declarations = vars.map((a) => a.node);
    
    for (const path of vars.slice(1)) {
        remove(path.parentPath);
    }
};
