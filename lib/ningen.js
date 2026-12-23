import * as declare from '@putout/plugin-declare';
import {
    parse,
    findPlaces,
    transform,
    print,
} from 'putout';
import * as arrayMethodPlugin from '#plugin';
import * as chainPlugin from '#chain-plugin';
import * as typeCheckerPlugin from '#type-checker-plugin';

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
    ['extract-function-from-type-checker', typeCheckerPlugin],
];

const isRule = (name) => (place) => place.rule === name;

const findRulesOptions = (source) => Object.fromEntries(RULES.map(transformRuleName(source)));

const getValues = (map) => [
    ...map.values(),
];

const reasonAll = async (places, overrides) => {
    const namesByRule = new Map();
    
    for (const [name, plugin] of RULES) {
        const rulePlaces = places.filter(isRule(name));
        const taken = [...namesByRule.values()].flatMap(getValues);
        
        namesByRule.set(name, await plugin.reason(rulePlaces, {
            ...overrides,
            taken,
        }));
    }
    
    return namesByRule;
};

const transformRulesOptions = (namesByRule, source) => Object.fromEntries(RULES.map(transformCallback(
    namesByRule,
    source,
)));

export const ningen = async (source, overrides = {}) => {
    const {
        fix,
        generateOnce,
        isTS,
        retryBudget,
        trace,
        examples,
    } = overrides;
    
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
        trace,
        examples,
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
