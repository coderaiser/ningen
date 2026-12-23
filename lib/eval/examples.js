export const EXAMPLES = [{
    file: 'cli-keypress/lib/keypress.js',
    name: 'isKeypress',
    method: 'filter',
    arrow: `(a) => a.name === '__keypress'`,
}, {
    file: 'cli-ruler/lib/rule-processor.js',
    name: 'getRule',
    method: 'map',
    arrow: '(a) => a.rule',
}, {
    file: 'engine-processor/lib/processor.js',
    name: 'addStar',
    method: 'map',
    arrow: '(a) => `**/${a}`',
}, {
    file: 'engine-runner/lib/store.js',
    name: 'isNotRemoved',
    method: 'filter',
    arrow: '(a) => a.node',
}, {
    file: 'eslint-plugin-putout/lib/putout/vue.js',
    name: 'isScript',
    method: 'filter',
    arrow: `({type, name}) => type === 'VElement' && name === 'script'`,
}, {
    file: 'eslint-plugin-putout/lib/putout/vue.js',
    name: 'isLang',
    method: 'find',
    arrow: `({key}) => key.name === 'lang'`,
}, {
    file: 'operator-add-args/lib/add-args.js',
    name: 'isCallOrStatement',
    method: 'find',
    arrow: '(path) => path.isCallExpression() || path.isStatement()',
}, {
    file: 'operator-ignore/lib/ignore.js',
    name: 'addQuotes',
    method: 'map',
    arrow: '(a) => `\'${a}\'`',
}, {
    file: 'operator-wasm/lib/wasm.js',
    name: 'addOneLineIndent',
    method: 'map',
    arrow: '(line) => ` ${line}`',
}, {
    file: 'operator-wasm/lib/wasm.js',
    name: 'removeOneLineIndent',
    method: 'map',
    arrow: `(line) => line.replace(' ', '')`,
}, {
    file: 'plugin-apply-shorthand-properties/lib/apply-shorthand-properties.js',
    name: 'isShorthand',
    method: 'createTypeChecker',
    arrow: '({node}) => node.shorthand',
}, {
    file: 'plugin-apply-shorthand-properties/lib/apply-shorthand-properties.js',
    name: 'isKeyMismatch',
    method: 'createTypeChecker',
    arrow: '({node}) => node.computed !== isStringLiteral(node.key)',
}, {
    file: 'plugin-apply-shorthand-properties/lib/apply-shorthand-properties.js',
    name: 'isEmpty',
    method: 'createTypeChecker',
    arrow: '(name) => !name',
}, {
    file: 'plugin-apply-shorthand-properties/lib/apply-shorthand-properties.js',
    name: 'isCapitalized',
    method: 'createTypeChecker',
    arrow: '(name) => /^[A-Z].+$/.test(name)',
}, {
    file: 'plugin-apply-shorthand-properties/lib/apply-shorthand-properties.js',
    name: 'isIgnored',
    method: 'createTypeChecker',
    arrow: '(name, {ignore}) => ignore.includes(name)',
}, {
    file: 'plugin-declare-before-reference/lib/declare-before-reference.js',
    name: 'isTopScope',
    method: 'find',
    arrow: '(a) => isFunction(a) || isProgram(a)',
}, {
    file: 'plugin-declare-before-reference/lib/declare-before-reference.js',
    name: 'isArrowOrBlock',
    method: 'find',
    arrow: '(a) => isArrowFunctionExpression(a) || isBlockStatement(a)',
}, {
    file: 'plugin-declare-before-reference/lib/declare-before-reference.js',
    name: 'getKey',
    method: 'map',
    arrow: '(a) => a.key',
}, {
    file: 'plugin-eslint/lib/remove-useless-properties/index.js',
    name: 'getName',
    method: 'map',
    arrow: '({key}) => extract(key)',
}, {
    file: 'plugin-esm/lib/apply-name-to-imported-file/get-imports-tuples.js',
    name: 'getMessage',
    method: 'map',
    arrow: '(a) => a.message',
}, {
    file: 'plugin-for-of/lib/remove-unused-variables/index.js',
    name: 'hasOneProperty',
    method: 'createTypeChecker',
    arrow: '({node}) => node.properties.length === 1',
}, {
    file: 'plugin-for-of/lib/remove-unused-variables/index.js',
    name: 'isFullyUnreferenced',
    method: 'createTypeChecker',
    arrow: '({node}, {variables}) => variables.length === node.properties.length',
}, {
    file: 'plugin-for-of/lib/remove-unused-variables/index.js',
    name: 'getValue',
    method: 'map',
    arrow: '({value}) => value',
}, {
    file: 'plugin-for-of/lib/remove-useless-variables/index.js',
    name: 'isNestedProperty',
    method: 'some',
    arrow: '({value}) => isObjectPattern(value)',
}, {
    file: 'plugin-for-of/lib/remove-useless-variables/index.js',
    name: 'isAssignment',
    method: 'some',
    arrow: '({value}) => isAssignmentPattern(value)',
}, {
    file: 'plugin-for-of/lib/remove-useless-variables/index.js',
    name: 'isToManyProperties',
    method: 'createTypeChecker',
    arrow: '({node}, {maxProperties}) => node.properties.length > maxProperties',
}, {
    file: 'plugin-for-of/lib/remove-useless-variables/index.js',
    name: 'isNested',
    method: 'createTypeChecker',
    arrow: '({node}) => node.properties.some(isNestedProperty)',
}, {
    file: 'plugin-for-of/lib/remove-useless-variables/index.js',
    name: 'hasAssignment',
    method: 'createTypeChecker',
    arrow: '({node}) => node.properties.some(isAssignment)',
}, {
    file: 'plugin-for-of/lib/some/index.js',
    name: 'isArrowBody',
    method: 'createTypeChecker',
    arrow: '(path) => path.parentPath.node.body === path.node',
}, {
    file: 'plugin-for-of/lib/some/index.js',
    name: 'isSingleDeclarator',
    method: 'createTypeChecker',
    arrow: '(path) => path.parentPath.parentPath.node.declarations.length === 1',
}, {
    file: 'plugin-math/lib/remove-unchanged-zero-declarations/index.js',
    name: 'isPlusOrMinus',
    method: 'createTypeChecker',
    arrow: '(a) => /^[+-]$/.test(a)',
}, {
    file: 'plugin-minify/lib/merge-variables/index.js',
    name: 'getNode',
    method: 'map',
    arrow: '(a) => a.node',
}, {
    file: 'plugin-nodejs/lib/declare-timers/index.js',
    name: 'isTimerName',
    method: 'createTypeChecker',
    arrow: '(a) => NAMES.includes(a)',
}, {
    file: 'plugin-promises/lib/remove-useless-await/index.js',
    name: 'isNotFunction',
    method: 'createTypeChecker',
    arrow: '(a) => !a.isFunction()',
}, {
    file: 'plugin-putout/lib/add-await-to-progress/index.js',
    name: 'isInsideTest',
    method: 'find',
    arrow: `({parentPath}) => compare(parentPath, 'test(__a, __b)')`,
}, {
    file: 'plugin-putout/lib/apply-number-to-boolean-literal/index.js',
    name: 'isNotNumber',
    method: 'createTypeChecker',
    arrow: `({parentPath}) => !compare(parentPath, 'Number(__a)')`,
}, {
    file: 'plugin-putout/lib/apply-number-to-boolean-literal/index.js',
    name: 'isNoVisitor',
    method: 'createTypeChecker',
    arrow: '(path) => !getVisitor(path)',
}, {
    file: 'plugin-putout/lib/apply-number-to-boolean-literal/index.js',
    name: 'hasNoParam',
    method: 'createTypeChecker',
    arrow: '(path) => !getVisitor(path).node.params.length',
}, {
    file: 'plugin-putout/lib/apply-traverser-to-ignore/index.js',
    name: 'getName',
    method: 'map',
    arrow: '({key}) => key.name',
}, {
    file: 'plugin-putout/lib/convert-traverse-to-include/index.js',
    name: 'isLastNotPush',
    method: 'createTypeChecker',
    arrow: '({node}) => !isPushCall(node.body.body.at(-1))',
}, {
    file: 'plugin-pyproject/lib/dependencies/index.js',
    name: 'getValue',
    method: 'map',
    arrow: `(property) => property.get('value')`,
}, {
    file: 'plugin-pyproject/lib/dependencies/index.js',
    name: 'getElements',
    method: 'flatMap',
    arrow: `(list) => list.get('elements')`,
}, {
    file: 'plugin-remove-duplicate-keys/lib/remove-duplicate-keys.js',
    name: 'addQuotes',
    method: 'map',
    arrow: '(a) => `\'${a}\'`',
}, {
    file: 'plugin-remove-empty/lib/pattern/index.js',
    name: 'isNull',
    method: 'filter',
    arrow: `(a) => !a && typeof a === 'object'`,
}, {
    file: 'plugin-return/lib/remove-last-empty/index.js',
    name: 'hasNext',
    method: 'createTypeChecker',
    arrow: '(path) => path.getNextSibling().node',
}, {
    file: 'plugin-rspack/lib/apply-global-define/index.js',
    name: 'hasNoEntry',
    method: 'createTypeChecker',
    arrow: `(path) => !getConfigProperty(path, 'entry')`,
}, {
    file: 'plugin-rspack/lib/apply-global-define/index.js',
    name: 'hasDefinedGlobal',
    method: 'createTypeChecker',
    arrow: '({parentPath}) => hasGlobalDefine(parentPath)',
}, {
    file: 'plugin-rspack/lib/apply-global-define/index.js',
    name: 'hasNode',
    method: 'createTypeChecker',
    arrow: '(a) => isArray(a) && a.some(includesNode)',
}, {
    file: 'plugin-sql/lib/convert-postgres-to-sqlite/apply-json-extract/index.js',
    name: 'getValue',
    method: 'map',
    arrow: '({value}) => value',
}, {
    file: 'plugin-tape/lib/convert-deep-equal-to-equal/index.js',
    name: 'isUndefinedName',
    method: 'createTypeChecker',
    arrow: `(a) => isIdentifier(a, { name: 'undefined', })`,
}, {
    file: 'plugin-travis/lib/disable-cache/index.js',
    name: 'isCache',
    method: 'find',
    arrow: `(property) => property.key.value === 'cache'`,
}, {
    file: 'plugin-travis/lib/set-node-versions/index.js',
    name: 'getValue',
    method: 'map',
    arrow: '({value}) => value',
}, {
    file: 'plugin-try-catch/lib/expand-args/index.js',
    name: 'isStaticProperty',
    method: 'every',
    arrow: '(node) => isObjectProperty(node) && !node.computed && isStatic(node.value)',
}, {
    file: 'plugin-type-checker/lib/check-type-passed/index.js',
    name: 'addQuotes',
    method: 'map',
    arrow: '(a) => `\'${a}\'`',
}, {
    file: 'plugin-type-checker/lib/convert-arrow-to-checker/index.js',
    name: 'isSign',
    method: 'createTypeChecker',
    arrow: '(value) => SIGNS.has(value)',
}, {
    file: 'plugin-type-checker/lib/remove-useless-success/index.js',
    name: 'isFail',
    method: 'createTypeChecker',
    arrow: `(a) => a.startsWith('-')`,
}, {
    file: 'plugin-type-checker/lib/remove-useless-success/index.js',
    name: 'isComparisonOperator',
    method: 'createTypeChecker',
    arrow: '(a) => a in INVERT',
}, {
    file: 'plugin-variables/lib/remove-unused/get-unused.js',
    name: 'onlyDeclared',
    method: 'filter',
    arrow: '({declared, used}) => declared && !used',
}, {
    file: 'plugin-variables/lib/remove-unused/get-vars/traverse.js',
    name: 'exists',
    method: 'filter',
    arrow: '({node}) => Boolean(node)',
}, {
    file: 'plugin-vitest/lib/v3-apply-browser-instances/index.js',
    name: 'getNode',
    method: 'map',
    arrow: '(path) => path.node',
}, {
    file: 'processor-toml/lib/toml.js',
    name: 'isDetectBracketSpacing',
    method: 'filter',
    arrow: '(a) => /^\\{\\s/.test(a)',
}, {
    file: 'processor-vue/lib/vue.js',
    name: 'transformBlock',
    method: 'map',
    arrow: '({source, startLine, extension}) => ({ source, startLine, extension, })',
}, {
    file: 'processor-yaml/lib/yaml.js',
    name: 'isYaml',
    method: 'filter',
    arrow: '(a) => !a.indexOf(__yaml_name)',
}, {
    file: 'test/lib/processor/index.js',
    name: 'isNotNullish',
    method: 'filter',
    arrow: '([, value]) => value !== null && !isUndefined(value)',
}, {
    file: 'type-checker/lib/type-checker.js',
    name: 'hasTypeName',
    method: 'filter',
    arrow: '({typeName}) => isString(typeName)',
}];
