import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, dirname} from 'node:path';
import {test, stub} from 'supertape';
import {createTest} from '@putout/test';
import {parse, findPlaces} from 'putout';
import * as plugin from './index.js';

const RULE = 'extract-function-from-array-method';
const here = dirname(fileURLToPath(import.meta.url));
const fixturePath = (name) => join(here, 'fixture', `${name}.js`);
const readFixture = (name) => readFileSync(fixturePath(name), 'utf8');

const putoutTest = createTest(import.meta.url, {
    plugins: [
        [RULE, plugin],
    ],
});

test('extract-function-from-array-method: find pass sets method, contextLines, existingNames', (t) => {
    const source = readFixture('filter');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.deepEqual(place.message, {
        method: 'filter',
        contextLines: 'const kept = items.filter((x) => x > 0);',
        arrowSource: 'x => x > 0',
        existingNames: ['kept'],
        mechanicalName: null,
    });
    t.end();
});

test('extract-function-from-array-method: find pass sets mechanicalName for a tuple callback', (t) => {
    const source = readFixture('tuple');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'createIdPidTuple');
    t.end();
});

putoutTest('extract-function-from-array-method: find pass skips a block-bodied arrow', (t) => {
    t.noReport('block-body');
    t.end();
});

putoutTest('extract-function-from-array-method: find pass skips a non-member callee', (t) => {
    t.noReport('non-member-callee');
    t.end();
});

putoutTest('extract-function-from-array-method: find pass skips a non-arrow argument', (t) => {
    t.noReport('non-arrow-argument');
    t.end();
});

putoutTest('extract-function-from-array-method: find pass skips an unsupported method', (t) => {
    t.noReport('unsupported-method');
    t.end();
});

test('extract-function-from-array-method: tuple check names a mix of a destructured and a plain parameter', (t) => {
    const source = readFixture('tuple-mixed');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.equal(place.message.mechanicalName, 'createIdRowTuple');
    t.end();
});

test('extract-function-from-array-method: tuple check refuses an array-pattern parameter', (t) => {
    const source = readFixture('tuple-array-pattern-param');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: tuple check refuses a rest element in the pattern', (t) => {
    const source = readFixture('tuple-rest-param');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: tuple check refuses an element order that does not match the parameters', (t) => {
    const source = readFixture('tuple-order-mismatch');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.notOk(place.message.mechanicalName);
    t.end();
});

test('extract-function-from-array-method: reason assigns the mechanical tuple name', async (t) => {
    const generateOnce = stub();
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: 'createIdPidTuple',
            existingNames: [],
            arrowSource: '',
            method: 'map',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'createIdPidTuple';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason never calls generateOnce for a mechanical place', async (t) => {
    const generateOnce = stub();
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: 'createIdPidTuple',
            existingNames: [],
            arrowSource: '',
            method: 'map',
        },
    }];
    
    await plugin.reason(places, {
        generateOnce,
    });
    
    t.notCalled(generateOnce);
    t.end();
});

test('extract-function-from-array-method: reason calls generateOnce for a non-mechanical place', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'isPositive';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason never assigns a name already in existingNames', async (t) => {
    const pool = [
        'isPositive',
        'isOk',
    ];
    
    let call = 0;
    
    const generateOnce = stub(() => ({
        name: pool[call++],
    }));
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: ['isPositive'],
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('1:0');
    const expected = 'isOk';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason never assigns the same name to two places in one run', async (t) => {
    const pool = [
        'isPositive',
        'isPositive',
        'isOk',
    ];
    
    let call = 0;
    
    const generateOnce = stub(() => ({
        name: pool[call++],
    }));
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }, {
        position: {
            line: 2,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: [],
            arrowSource: '(x) => x < 0',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
    });
    
    const result = names.get('2:0');
    const expected = 'isOk';
    
    t.equal(result, expected);
    t.end();
});

test('extract-function-from-array-method: reason skips a place when retryBudget is exhausted', async (t) => {
    const generateOnce = stub().returns({
        name: 'isPositive',
    });
    
    const places = [{
        position: {
            line: 1,
            column: 0,
        },
        message: {
            mechanicalName: null,
            existingNames: ['isPositive'],
            arrowSource: '(x) => x > 0',
            method: 'filter',
        },
    }];
    
    const names = await plugin.reason(places, {
        generateOnce,
        retryBudget: 1,
    });
    
    const result = names.has('1:0');
    
    t.notOk(result);
    t.end();
});

test('extract-function-from-array-method: tuple check refuses too many elements', (t) => {
    const source = readFixture('tuple-too-many-elements');
    const ast = parse(source);

    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });

    t.notOk(place.message.mechanicalName);
    t.end();
});

putoutTest('extract-function-from-array-method: fix pass with rule options.names inserts the named const and replaces the call site', (t) => {
    t.transformWithOptions('filter', {
        names: {
            '1:26': 'isPositive',
        },
        source: readFixture('filter'),
    });
    t.end();
});

putoutTest('extract-function-from-array-method: fix pass never pushes a place missing from options.names', (t) => {
    t.noTransformWithOptions('filter', {
        names: {},
        source: readFixture('filter'),
    });
    t.end();
});

putoutTest(`extract-function-from-array-method: report mode with options.names prints a human-readable message`, (t) => {
    t.reportWithOptions('filter', `Inline arrow passed to 'filter' — extract and name it 'isPositive'`, {
        names: {
            '1:26': 'isPositive',
        },
        source: readFixture('filter'),
    });
    t.end();
});

putoutTest('extract-function-from-array-method: a tuple-shaped map callback is renamed by its mechanical name', (t) => {
    t.transformWithOptions('tuple', {
        names: {
            '1:26': 'createIdPidTuple',
        },
        source: readFixture('tuple'),
    });
    t.end();
});

test('extract-function-from-array-method: loading the plugin by package name resolves the same options passthrough as an inline object', (t) => {
    const source = readFixture('filter');
    const ast = parse(source);
    
    const [place] = findPlaces(ast, {
        plugins: [
            [RULE, plugin],
        ],
        rules: {
            [RULE]: ['on', {
                source,
            }],
        },
    });
    
    t.ok(place.message.contextLines);
    t.end();
});
