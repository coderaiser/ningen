export const getImportsTuples = (file, content, ast) => {
    const places = transform(ast, {
        fix: false,
        plugins: [
            ['get-imports', getImportsPlugin],
        ],
    });
    
    const filename = getFilename(file);
    const dir = dirname(filename);
    
    const imports = places.map((a) => a.message);
    
    return buildImports(dir, imports);
};
