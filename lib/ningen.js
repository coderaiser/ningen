import * as declare from '@putout/plugin-declare';
import {
    parse,
    findPlaces,
    transform,
    print,
} from 'putout';
import * as plugin from '#plugin';

const RULE = 'extract-function-from-array-method';

export const ningen = async (source, {fix, generateOnce, isTS, retryBudget} = {}) => {
    const ast1 = parse(source, {
        isTS,
    });
    
    const places = findPlaces(ast1, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    const names = await plugin.reason(places, {
        generateOnce,
        retryBudget,
    });
    
    const namesObject = Object.fromEntries(names);
    
    const ast2 = parse(source, {
        isTS,
    });
    
    const reportPlaces = transform(ast2, {
        fix,
        plugins: [
            [RULE, plugin],
            ['declare', declare],
        ],
        rules: {
            [RULE]: ['on', {
                names: namesObject,
                source,
            }],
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
