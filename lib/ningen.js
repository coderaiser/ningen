import * as declare from '@putout/plugin-declare';
import {
    parse,
    findPlaces,
    transform,
    print,
} from 'putout';
import * as arrayMethodPlugin from '#plugin';
import * as chainPlugin from '#chain-plugin';

const transformCallback = (namesByRule, source) => ([name]) => [
    name,
    ['on', {
        names: Object.fromEntries(namesByRule.get(name)),
        source,
    }],
];

const transformRuleName = (source) => ([name]) => [
    name,
    ['on', {
        source,
    }],
];

const RULES = [
    ['extract-function-from-array-method', arrayMethodPlugin],
    ['extract-chain-from-template-literal', chainPlugin],
];

const isRule = (name) => (place) => place.rule === name;

const findRulesOptions = (source) => Object.fromEntries(RULES.map(transformRuleName(source)));

const reasonAll = async (places, overrides) => {
    const namesByRule = new Map();
    
    for (const [name, plugin] of RULES) {
        const rulePlaces = places.filter(isRule(name));
        namesByRule.set(name, await plugin.reason(rulePlaces, overrides));
    }
    
    return namesByRule;
};

const transformRulesOptions = (namesByRule, source) => Object.fromEntries(RULES.map(transformCallback(
    namesByRule,
    source,
)));

export const ningen = async (source, {fix, generateOnce, isTS, retryBudget} = {}) => {
    const ast1 = parse(source, {
        isTS,
    });
    
    const places = findPlaces(ast1, {
        plugins: RULES,
        rules: findRulesOptions(source),
    });
    
    const namesByRule = await reasonAll(places, {
        generateOnce,
        retryBudget,
    });
    
    const ast2 = parse(source, {
        isTS,
    });
    
    const reportPlaces = transform(ast2, {
        fix,
        plugins: [
            ...RULES,
            ['declare', declare],
        ],
        rules: {
            ...transformRulesOptions(namesByRule, source),
            declare: 'on',
        },
    });
    
    if (!fix)
        return {
            code: source,
            places: reportPlaces,
        };
    
    return {
        code: print(ast2),
        places: reportPlaces,
    };
};
