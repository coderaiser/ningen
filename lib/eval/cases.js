export const CASES = [
    ['declarations', [
        'getDeclarations',
        'extractDeclarations',
        'toDeclarations',
    ]],
    ['identifier-name', [
        'isSameName',
        'hasSameName',
        'isNamed',
        'matchesName',
        'isIdentifierNamed',
        'isIdentifierNameMatch',
    ]],
    ['rule-options', [
        'createEntry',
        'createRuleOptions',
        'toRuleOptions',
        'createRuleEntry',
    ]],
    ['rule-options-with-names', [
        'createRuleOptions',
        'toRuleOptions',
        'createRuleEntry',
        'addRuleNames',
    ]],
    ['direct-path', [
        'isDirectPath',
        'isFile',
        'hasExtension',
        'isSupportedFile',
        'isJsFile',
    ]],
    [
        'glob-pattern',
        [
            'toPattern',
            'addPattern',
            'appendPattern',
            'toGlob',
            'createGlob',
            'createPattern',
        ],
    ],
    ['fixture-file', [
        'isNotFixture',
        'isSupportedFile',
        'isSource',
        'isNotInFixture',
    ]],
    [
        'capitalize',
        ['capitalize', 'capitalizeWord'],
    ],
    [
        'map-values',
        ['getValues', 'extractValues', 'getNames'],
    ],
    ['tuple', [
        'isTuple',
        'isArray',
        'isArrayExpression',
    ]],
    ['elements', ['getElements', 'extractElements']],
    ['arrow', [
        'isArrow',
        'isArrowFunction',
        'isArrowFunctionExpression',
    ]],
    [
        'same-rule',
        [
            'isRule',
            'isSameRule',
            'matchesRule',
            'hasRule',
        ],
    ],
    ['chain-depth', [
        'isLongChain',
        'isDeepChain',
        'hasMinDepth',
        'hasMinChainDepth',
        'isChainExpression',
    ]],
    ['evaluate-method', [
        'isEvaluateMethodName',
        'isEvaluateMethod',
        'isEvaluateName',
        'hasEvaluateMethod',
    ]],
    ['table-import', [
        'isTableImport',
        'isImportedTable',
        'isTableCallee',
        'calleeResolvesToTableImport',
        'isTableImportCall',
    ]],
];
